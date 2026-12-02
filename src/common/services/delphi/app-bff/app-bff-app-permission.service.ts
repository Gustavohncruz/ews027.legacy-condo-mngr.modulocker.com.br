import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { createHash, randomInt, randomUUID } from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";
import {
    AppBffAppPermissionGrantRequest,
    AppBffAppPermissionRevokeRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/** O condominio nao foi informado, ou nao existe. */
export class AppPermissionInstallError extends Error {}

/** O telefone nao foi informado, ou nao tem cadastro. */
export class AppPermissionPhoneError extends Error {}

/** Nenhum modulocker ativo na instalacao: o 409 "Condominio Desativado" do Delphi. */
export class AppPermissionInactiveError extends Error {}

/**
 * A permissao de usar o app, na base legada.
 *
 * Reproduz `TUserAdd.New` e `TUserAdd.Block` do Delphi
 * (`Model/Model.clientUser.pas:8393` e `:8274`), que servem o
 * `POST /api_mobile/UserAdd` e o `PUT /api_mobile/UserBlock`.
 *
 * **Nao e bloqueio de morador.** O `DelphiAdminRole` do ews034 chama estas duas
 * como `ADD_APP` e `REMOVE_APP`, e documenta: "adiciona ou remove a permissao
 * para instalar App". O nome `UserBlock` e heranca; o efeito e suspender o
 * vinculo de grupo.
 *
 * Quem chama e o ews034, e nao o app — e por isso o corpo fala por **telefone e
 * `UUIDINSTALL`**, e nao por `IDUSUARIO` e `IDMCM`: sao as chaves que as duas
 * plataformas compartilham.
 */
@Injectable()
export class AppBffAppPermissionService {

    private readonly logger = new Logger(AppBffAppPermissionService.name);

    /** Vinculo ativo, e vinculo suspenso, como o Delphi os numera. */
    private static readonly ATIVO = 0;
    private static readonly SUSPENSO = 3;

    /** `IDREST = 7` marca a origem: veio da administracao, e nao do app. */
    private static readonly ORIGEM_ADMIN = 7;

    /**
     * `MLINSTALL.UUIDINSTALL` e `uniqueidentifier` no SQL Server.
     *
     * Texto que nao tem essa forma nao vira consulta vazia: o banco recusa a
     * conversao e a chamada morre em erro de servidor. Conferir aqui e o que
     * mantem "condominio desconhecido" como recusa de negocio.
     */
    private static readonly FORMATO_UUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly userIdentity: UserIdentityService,
    ) { }

    /**
     * Concede a permissao.
     *
     * O morador e achado pelo telefone e criado quando nao existe. `isManager`
     * vira `FLUSERADM`, e e o que separa o gestor do destinatario comum.
     *
     * **Reativa quem estava inativo**: o Delphi faz `STUSUARIO = 0` no cadastro
     * e no vinculo, porque conceder de novo a quem foi suspenso e o caso comum
     * — troca de sindico, morador que voltou.
     *
     * Devolve o que o `TUserAddResult` do Delphi leva (`Model.clientUser.pas:9703-9705`):
     * o id e o `MLUSUARIO.UUIDUSUARIO` do morador criado ou achado.
     */
    async grant(
        request: AppBffAppPermissionGrantRequest,
    ): Promise<{ idUsuario: number; uuidUsuario: string }> {

        const telefone = String(request?.phone ?? '').trim();
        const instalacao = String(request?.installRef ?? '').trim();

        if (!instalacao) throw new AppPermissionInstallError('Condominio nao informado.');
        if (!telefone) throw new AppPermissionPhoneError('Telefone nao informado');

        const mcms = AppBffAppPermissionService.activeMcms(await this.mcmsOf(instalacao));

        const { idUsuario, uuidUsuario } = await this.ensureUser(
            telefone, String(request?.name ?? ''), mcms[0].idMcm,
        );

        /** Cadastro suspenso volta a valer: e o `UPDATE_MLUSUARIO` do original. */
        await this.dataSource.query(
            `UPDATE MLUSUARIO SET STUSUARIO = @1
             WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) <> @1`,
            [idUsuario, AppBffAppPermissionService.ATIVO],
        );

        const flUserAdm = request?.isManager ? 1 : 0;

        for (const mcm of mcms) {

            const idGrupo = await this.groupOf(idUsuario, mcm);

            /** O Delphi so cria o endereco quando o vinculo com o modulocker e novo. */
            if (!(await this.linkGroup(idUsuario, idGrupo, flUserAdm))) {
                await this.createAddress(idUsuario, mcm.idMcm);
            }

            await this.managerWindow(idUsuario, idGrupo, flUserAdm);
        }

        this.logger.log(
            `Permissao de app concedida a ${idUsuario} em ${mcms.length} modulocker(s)`
            + `${flUserAdm ? ' como gestor' : ''}`,
        );

        return { idUsuario, uuidUsuario };
    }

    /**
     * Retira a permissao.
     *
     * O vinculo fica **suspenso** (`STUSUARIO = 3`), e nao apagado: o historico
     * do morador naquele condominio continua, e conceder de novo o reativa.
     */
    async revoke(request: AppBffAppPermissionRevokeRequest): Promise<{ alcancados: number }> {

        const telefone = String(request?.phone ?? '').trim();
        const instalacao = String(request?.installRef ?? '').trim();

        if (!instalacao) throw new AppPermissionInstallError('Condominio nao informado.');
        if (!telefone) throw new AppPermissionPhoneError('Telefone nao informado');

        /** O empate e da conta da plataforma nova, quando o telefone tem uma. */
        const idDaConta = await this.userIdentity.accountOwnerOf(telefone);

        const [morador] = await this.dataSource.query(
            `SELECT TOP 1 IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE TELEFONE = @0
             ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC`,
            [telefone, idDaConta],
        ) ?? [];

        if (!morador) throw new AppPermissionPhoneError('Telefone nao encontrado');

        const grupos = await this.groupsOf(instalacao);
        const idUsuario = Number(morador.IDUSUARIO);

        let alcancados = 0;

        for (const idGrupo of grupos) {

            const resultado = await this.dataSource.query(`
                UPDATE MLGRUPOUSUARIO_MLUSUARIO SET STUSUARIO = @2, IDREST = @3, FLMANAGEMENTAPP = 0
                WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
            `, [
                idUsuario,
                idGrupo,
                AppBffAppPermissionService.SUSPENSO,
                AppBffAppPermissionService.ORIGEM_ADMIN,
            ]);

            alcancados += Array.isArray(resultado) ? 0 : 1;
        }

        this.logger.log(`Permissao de app retirada de ${idUsuario} em ${grupos.length} grupo(s)`);

        return { alcancados: grupos.length };
    }

    /**
     * Os grupos de destinatario da instalacao.
     *
     * Uma instalacao tem varios modulockers, e cada um responde por um grupo. O
     * Delphi percorre todos, e e por isso que conceder e retirar alcancam o
     * condominio inteiro, e nao um equipamento.
     */
    private async groupsOf(uuidInstall: string): Promise<number[]> {

        if (!AppBffAppPermissionService.FORMATO_UUID.test(uuidInstall)) {
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        }

        const linhas = await this.dataSource.query(`
            SELECT DISTINCT GRUS.IDGRUPOUSUARIO
            FROM MLINSTALL I WITH(NOLOCK)
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDINSTALL = I.IDINSTALL )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMCM = MC.IDMCM )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
            WHERE I.UUIDINSTALL = @0
        `, [uuidInstall]);

        const grupos = (linhas ?? [])
            .map((linha: Record<string, unknown>) => Number(linha.IDGRUPOUSUARIO))
            .filter((id: number) => !!id);

        if (!grupos.length) throw new AppPermissionInstallError('Modulocker nao encontrado');

        return grupos;
    }

    /**
     * Os modulockers da instalacao, cada um com seus grupos de destinatario.
     *
     * E o `SQL_MLINSTALL_MCM` do `TUserAdd.New`, com os grupos que o
     * `SQL_CLIENTUSER` do mesmo metodo resolve por modulocker.
     */
    private async mcmsOf(uuidInstall: string): Promise<{ idMcm: number; stMcm: number; grupos: number[] }[]> {

        if (!AppBffAppPermissionService.FORMATO_UUID.test(uuidInstall)) {
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        }

        const linhas = await this.dataSource.query(`
            SELECT DISTINCT MC.IDMCM, ISNULL(MC.STMCM, 0) STMCM, GRUS.IDGRUPOUSUARIO
            FROM MLINSTALL I WITH(NOLOCK)
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDINSTALL = I.IDINSTALL )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMCM = MC.IDMCM )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
            WHERE I.UUIDINSTALL = @0
            ORDER BY MC.IDMCM, GRUS.IDGRUPOUSUARIO
        `, [uuidInstall]);

        const mcms: { idMcm: number; stMcm: number; grupos: number[] }[] = [];

        for (const linha of linhas ?? []) {

            const idMcm = Number(linha.IDMCM);
            const idGrupo = Number(linha.IDGRUPOUSUARIO);

            if (!idMcm || !idGrupo) continue;

            let mcm = mcms.find((m) => m.idMcm === idMcm);

            if (!mcm) {
                mcm = { idMcm, stMcm: Number(linha.STMCM ?? 0), grupos: [] };
                mcms.push(mcm);
            }

            mcm.grupos.push(idGrupo);
        }

        if (!mcms.length) throw new AppPermissionInstallError('Modulocker nao encontrado');

        return mcms;
    }

    /**
     * A regra `MCMInativo` do `TUserAdd.New` (`Model.clientUser.pas:9495`).
     *
     * Modulocker inativo e pulado so enquanto nenhum ativo passou; depois do
     * primeiro ativo, os seguintes entram mesmo inativos. Sem nenhum ativo, a
     * resposta e o 409 "Condominio Desativado", sem escrita nenhuma.
     */
    private static activeMcms<T extends { stMcm: number }>(mcms: T[]): T[] {

        const primeiroAtivo = mcms.findIndex((mcm) => mcm.stMcm === 0);

        if (primeiroAtivo < 0) throw new AppPermissionInactiveError('Condominio Desativado');

        return mcms.slice(primeiroAtivo);
    }

    /**
     * O grupo do modulocker que recebe o vinculo: um so, o `TOP 1` do
     * `SQL_CLIENTUSER` do `TUserAdd.New` (`Model.clientUser.pas:9361-9381`).
     *
     * A consulta junta os grupos do modulocker aos vinculos deles e ordena por
     * `U.IDUSUARIO DESC`, com o morador em `LEFT JOIN`: o grupo em que ele ja
     * esta vem primeiro; sem isso, um grupo que tenha algum vinculo. O Delphi
     * nao desempata entre grupos — aqui o menor `IDGRUPOUSUARIO` decide.
     *
     * Modulocker cujos grupos nao tem vinculo nenhum o Delphi recusa com 500;
     * aqui o vinculo vai para o primeiro grupo dele.
     */
    private async groupOf(idUsuario: number, mcm: { idMcm: number; grupos: number[] }): Promise<number> {

        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 GRUS.IDGRUPOUSUARIO
            FROM MLMODULE MD WITH(NOLOCK)
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO AND U.IDUSUARIO = @1 )
            WHERE MD.IDMCM = @0
            ORDER BY U.IDUSUARIO DESC, GRUS.IDGRUPOUSUARIO
        `, [mcm.idMcm, idUsuario]) ?? [];

        return Number(linha?.IDGRUPOUSUARIO) || mcm.grupos[0];
    }

    /**
     * O endereco do morador naquele modulocker, copiado do endereco do
     * modulocker, com um `MLCOMPLEMENTO` vazio por tipo de complemento.
     *
     * E o `InsertEndeString`, o `InsertComplString` e o `InsertEndeUserString`
     * do `TUserAdd.New` (`Model.clientUser.pas:9584-9628`). Sem o
     * `MLUSUARIO_MLENDERECO` a leitura do usuario nao lista o modulocker, e o
     * app do sindico recebe `MCMLIST` vazio.
     */
    private async createAddress(idUsuario: number, idMcm: number): Promise<void> {

        const [origem] = await this.dataSource.query(`
            SELECT E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];

        if (!origem) throw new Error(`Endereco do modulocker ${idMcm} nao encontrado`);

        const [inserido] = await this.dataSource.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [origem.LOGRADOURO, origem.NUMERO, origem.BAIRRO, origem.CEP, origem.IDCIDADE]) ?? [];

        const idEndereco = Number(inserido?.ID);

        if (!idEndereco) throw new Error('Erro na gravacao do endereco');

        const tipos = await this.dataSource.query(`
            SELECT DISTINCT MC.IDTIPOCOMPLEMENTO, MC.ORDEM
            FROM MLMCM_MLTIPOCOMPLEMENTO MC WITH(NOLOCK)
                JOIN MLTIPOCOMPLEMENTO MT WITH(NOLOCK)
                    ON ( MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
            WHERE MC.IDMCM = @0
            ORDER BY MC.ORDEM
        `, [idMcm]);

        for (const tipo of tipos ?? []) {
            await this.dataSource.query(`
                INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
                VALUES ( @0, @1, @2 )
            `, [idEndereco, Number(tipo.IDTIPOCOMPLEMENTO), AppBffAppPermissionService.ORIGEM_ADMIN]);
        }

        await this.dataSource.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);
    }

    /**
     * A janela de acesso de gestao: todos os dias, o dia inteiro, para o
     * sindico; nenhuma para quem nao e. `UPDATEMLUSUARIOADMACESSO` e
     * `DELETEMLUSUARIOADMACESSO` do `TUserAdd.New` (`Model.clientUser.pas:9632-9647`).
     * A janela que ja existe nao e sobrescrita.
     */
    private async managerWindow(idUsuario: number, idGrupo: number, flUserAdm: number): Promise<void> {

        if (flUserAdm === 1) {

            await this.dataSource.query(`
                IF NOT EXISTS (
                    SELECT TOP 1 IDUSUARIOADMACESSO FROM MLUSUARIOADMACESSO
                    WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
                )
                BEGIN
                    INSERT INTO MLUSUARIOADMACESSO ( IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM )
                    VALUES ( @0, @1, 1, '00:00', '23:59' ), ( @0, @1, 2, '00:00', '23:59' ),
                           ( @0, @1, 3, '00:00', '23:59' ), ( @0, @1, 4, '00:00', '23:59' ),
                           ( @0, @1, 5, '00:00', '23:59' ), ( @0, @1, 6, '00:00', '23:59' ),
                           ( @0, @1, 7, '00:00', '23:59' )
                END
            `, [idUsuario, idGrupo]);

            return;
        }

        await this.dataSource.query(`
            DELETE FROM MLUSUARIOADMACESSO
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, idGrupo]);
    }

    /**
     * O morador pelo telefone, criado quando ainda nao existe.
     *
     * O cadastro novo nasce como no `INSERENEWUSER` do `TUserAdd.New`
     * (`Model.clientUser.pas:9314` e `:9541-9561`): nome em maiusculas, o
     * codigo de ativacao em claro no `TOKENEMERGENCIAL` e `sha256(telefone +
     * codigo)` no `ADDTOKEN`, um `GUID` e o modulocker em `IDPARENTMCM`. Sem o
     * `ADDTOKEN` o login com `newuser: 1` nao acha o morador e responde 403.
     */
    private async ensureUser(
        telefone: string,
        nome: string,
        idMcm: number,
    ): Promise<{ idUsuario: number; uuidUsuario: string }> {

        /** O empate e da conta da plataforma nova, quando o telefone tem uma. */
        const idDaConta = await this.userIdentity.accountOwnerOf(telefone);

        const [existente] = await this.dataSource.query(
            `SELECT TOP 1 IDUSUARIO, UUIDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE TELEFONE = @0
             ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC`,
            [telefone, idDaConta],
        ) ?? [];

        if (existente) {
            return {
                idUsuario: Number(existente.IDUSUARIO),
                uuidUsuario: String(existente.UUIDUSUARIO ?? ''),
            };
        }

        /** `System.Random(9)`: seis digitos de 0 a 8. */
        const codigo = Array.from({ length: 6 }, () => randomInt(9)).join('');

        const [criado] = await this.dataSource.query(`
            INSERT INTO MLUSUARIO ( NMUSUARIO, TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, GUID, IDREST )
            VALUES ( @1, @0, @2, GETUTCDATE(), @3, @4, @5, @6 );
            SELECT IDUSUARIO AS ID, UUIDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = SCOPE_IDENTITY()
        `, [
            telefone,
            nome.toUpperCase(),
            createHash('sha256').update(`${telefone}${codigo}`).digest('hex'),
            idMcm,
            codigo,
            randomUUID().toUpperCase(),
            AppBffAppPermissionService.ORIGEM_ADMIN,
        ]) ?? [];

        return { idUsuario: Number(criado?.ID ?? 0), uuidUsuario: String(criado?.UUIDUSUARIO ?? '') };
    }

    /**
     * O vinculo com o grupo, criado ou reativado.
     *
     * `FLMANAGEMENTAPP` segue o `FLUSERADM`, como no `TUserAdd.New` do Delphi
     * (`Model.clientUser.pas:9534` e `:9593`): e ele que libera o login do app
     * de gestao, e sem ele o `clientUserSMSTokenByPhoneADM` do Delphi recusa
     * o sindico com 403.
     *
     * Devolve se o vinculo ja existia.
     */
    private async linkGroup(idUsuario: number, idGrupo: number, flUserAdm: number): Promise<boolean> {

        const [existente] = await this.dataSource.query(
            `SELECT TOP 1 IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`,
            [idUsuario, idGrupo],
        ) ?? [];

        if (existente) {

            await this.dataSource.query(`
                UPDATE MLGRUPOUSUARIO_MLUSUARIO
                SET STUSUARIO = @2, IDREST = @3, FLUSERADM = @4, FLMANAGEMENTAPP = @4
                WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
            `, [
                idUsuario, idGrupo,
                AppBffAppPermissionService.ATIVO,
                AppBffAppPermissionService.ORIGEM_ADMIN,
                flUserAdm,
            ]);

            return true;
        }

        /** Sem `STUSUARIO`: o `INSERT_MLGRUPOUSUARIO` do Delphi (`Model.clientUser.pas:9405`) deixa o vinculo novo nulo. */
        await this.dataSource.query(`
            INSERT INTO MLGRUPOUSUARIO_MLUSUARIO
                ( IDGRUPOUSUARIO, IDUSUARIO, IDREST, FLUSERADM, FLMANAGEMENTAPP )
            VALUES ( @1, @0, @2, @3, @3 )
        `, [
            idUsuario, idGrupo,
            AppBffAppPermissionService.ORIGEM_ADMIN,
            flUserAdm,
        ]);

        return false;
    }
}
