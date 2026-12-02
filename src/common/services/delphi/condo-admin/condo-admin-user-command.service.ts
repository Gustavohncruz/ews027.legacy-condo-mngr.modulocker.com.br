import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { createHash, randomInt } from "crypto";
import { DataSource, EntityManager } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffUserRemoveService } from "../app-bff/app-bff-user-remove.service";
import { CondoAdminUserQueryService, CondoAdminUserNotFoundError } from "./condo-admin-user-query.service";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
import { UserIdentityService } from "../user/user-identity.service";

/** O corpo não serve: telefone curto, modulocker sem síndico, complemento alheio. */
export class CondoAdminUserRefusedError extends Error {}

export interface CondoAdminUserInvite {
    phone: string;
    /** `MLMCM.UUIDMCM` dos modulockers em que o morador entra. */
    modulockerIds: string[];
}

export interface CondoAdminUserChanges {
    name?: string;
    cpf?: string;
    email?: string;
    nickname?: string;
    notes?: string;
    isHandicap?: boolean;
    receiveInCommonBoxes?: boolean;
    /** Valores de complemento (torre, apartamento), pelo `UUIDCOMPLEMENTO`. */
    complements?: Array<{ id: string; value: string }>;
}

/**
 * As escritas da gestão de moradores sobre a base do Delphi.
 *
 * Toda escrita termina com o aviso de usuários em `MLTASKTRAY`, **na mesma
 * transação**: é ele que faz a novidade chegar ao armário, e é por ele que a
 * tela sabe se chegou. Gravar sem avisar deixaria a tela dizendo "enviado" de
 * uma versão que o equipamento nunca viu.
 *
 * `IDREST = 3` marca a origem como o frontend de gestão, que é o que o Delphi
 * grava nesta mesma tela (`ModulockerRestFront`).
 */
@Injectable()
export class CondoAdminUserCommandService {

    private readonly logger = new Logger(CondoAdminUserCommandService.name);

    /** O mesmo piso do Delphi. Telefone menor que isso não é telefone. */
    private static readonly MIN_PHONE_LENGTH = 10;

    private static readonly ORIGEM_FRONT = 3;

    /** Estado do vínculo: 0 aprovado, 4 aguardando o síndico. */
    private static readonly STATUS_ACTIVE = 0;
    private static readonly STATUS_WAITING = 4;

    private static readonly TASK_NOTE = 'ews027 condoAdminUser';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly query: CondoAdminUserQueryService,
        private readonly dispatch: ModulockerDispatchStatusService,
        private readonly remover: AppBffUserRemoveService,
        private readonly userIdentity: UserIdentityService,
    ) { }

    /**
     * O síndico coloca um morador nos modulockers, pelo telefone.
     *
     * Reproduz `TClientUserNewDestFront.New` (`ModulockerRestFront`,
     * `Model.clientUser.pas:1733`), que serve o `POST clientUserFromAdmFront`:
     *
     * 1. o morador é achado pelo telefone ou criado, com um código de ativação
     *    (`ADDTOKEN = sha256(telefone + código)`, código em claro no
     *    `TOKENEMERGENCIAL`);
     * 2. o primeiro modulocker precisa de um síndico ativo — sem ele o Delphi
     *    recusa ("Não foi localizado nenhum usuário ADM");
     * 3. em cada modulocker: vínculo com o grupo, endereço copiado do endereço
     *    de instalação e uma linha vazia de complemento por tipo daquele
     *    modulocker.
     *
     * Duas diferenças, as duas onde o original não faz o que pretende:
     *
     * - o Delphi regrava o estado de **todos** os vínculos do morador que já
     *   existia (`UPDATEGRUPOSTATUS` sem modulocker), o que devolveria para
     *   "aguardando" o vínculo que ele tem em outro condomínio. Aqui só os
     *   vínculos dos modulockers do convite são tocados;
     * - o `INSERT` do vínculo novo no Delphi tem quatro colunas e dois valores,
     *   e falha. Aqui ele grava o que pretendia.
     *
     * O código **não é enviado**: o envio por SMS e WhatsApp desta rota está
     * desligado no Delphi ("Parece que foi descontinuado", 07/04/2025). O
     * morador ativa pelo app, que pede o código pelo telefone.
     */
    async invite(invite: CondoAdminUserInvite, scopedCondoIds?: string[]): Promise<{ id: string }> {

        const phone = String(invite?.phone ?? '').replace(/\D/g, '');

        if (phone.length < CondoAdminUserCommandService.MIN_PHONE_LENGTH)
            throw new CondoAdminUserRefusedError('Telefone inválido');

        const mcms = await this.resolveModulockers(invite?.modulockerIds ?? [], scopedCondoIds);

        const manager = await this.readManager(mcms[0].idMcm);

        const code = Array.from({ length: 6 }, () => randomInt(9)).join('');
        const tokenHash = createHash('sha256').update(`${phone}${code}`).digest('hex');

        /**
         * O empate e da conta da plataforma nova, quando o telefone tem uma.
         * A pergunta sai antes da transacao: ela vai ao barramento.
         */
        const idDaConta = await this.userIdentity.accountOwnerOf(phone);

        const idUsuario = await this.dataSource.transaction(async (tx) => {

            const [existing] = await tx.query(`
                SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
                WHERE TELEFONE = @0
                ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC, ISNULL(STUSUARIO, 0) ASC
            `, [phone, idDaConta]) ?? [];

            const id = existing
                ? await this.reinvite(tx, Number(existing.IDUSUARIO), tokenHash, code, mcms, manager)
                : await this.createUser(tx, phone, tokenHash, code, mcms[0].idMcm);

            for (const mcm of mcms)
                await this.enroll(tx, id, mcm.idMcm);

            await this.dispatch.enqueue(tx, 'users', { idUsuario: id }, CondoAdminUserCommandService.TASK_NOTE);

            return id;
        });

        const [row] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) uuid FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0
        `, [idUsuario]);

        this.logger.log(`Morador ${idUsuario} convidado para ${mcms.length} modulocker(s)`);

        return { id: row.uuid };
    }

    /**
     * Alteração parcial do cadastro: só o que veio no corpo é gravado.
     *
     * O telefone não entra: ele é a identidade do morador no app e tem rota
     * própria, com código de confirmação. A marcação de síndico também não: ela
     * é do ews034, que a mantém em `FLUSERADM` a partir dos agentes do
     * condomínio.
     */
    async update(uuid: string, changes: CondoAdminUserChanges, scopedCondoIds?: string[]): Promise<void> {

        const user = await this.query.findByUuid(uuid, scopedCondoIds);
        const idMcms = user.links.map((link) => link.idMcm);

        const columns: Array<[string, unknown]> = [];

        if (changes.name !== undefined) columns.push(['NMUSUARIO', String(changes.name).toUpperCase()]);
        if (changes.cpf !== undefined) columns.push(['CPF', String(changes.cpf).replace(/\D/g, '')]);
        if (changes.email !== undefined) columns.push(['EMAIL', changes.email]);
        if (changes.nickname !== undefined) columns.push(['NICKNAME', changes.nickname]);
        if (changes.notes !== undefined) columns.push(['OBS', changes.notes]);
        if (changes.isHandicap !== undefined) columns.push(['FLCADEIRANTE', changes.isHandicap ? 1 : 0]);
        if (changes.receiveInCommonBoxes !== undefined)
            columns.push(['FLRECEIVEINCOMMONBOXES', changes.receiveInCommonBoxes ? 1 : 0]);

        await this.dataSource.transaction(async (tx) => {

            if (columns.length) {

                const set = columns.map(([column], index) => `${column} = @${index}`).join(', ');

                await tx.query(`
                    UPDATE MLUSUARIO SET ${set}, IDREST = @${columns.length}
                    WHERE IDUSUARIO = @${columns.length + 1}
                `, [...columns.map(([, value]) => value), CondoAdminUserCommandService.ORIGEM_FRONT, user.idUsuario]);
            }

            for (const complement of changes.complements ?? []) {

                /**
                 * O complemento só é gravado se for do endereço do morador num
                 * modulocker do escopo. Sem essa condição, o uuid de um
                 * complemento qualquer reescreveria o apartamento de outro
                 * morador.
                 *
                 * O `OUTPUT` vai para uma variável porque `MLCOMPLEMENTO` tem
                 * gatilhos, e o SQL Server recusa `OUTPUT` sem `INTO` nesse caso.
                 */
                const [{ updated }] = await tx.query(`
                    DECLARE @updated TABLE ( IDCOMPLEMENTO INT );
                    UPDATE C SET C.VLCOMPLEMENTO = @0, C.IDREST = @1
                    OUTPUT INSERTED.IDCOMPLEMENTO INTO @updated
                    FROM MLCOMPLEMENTO C
                        JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                    WHERE C.UUIDCOMPLEMENTO = TRY_CONVERT(UNIQUEIDENTIFIER, @2)
                        AND UE.IDUSUARIO = @3 AND UE.IDMCM IN ( ${idMcms.join(', ')} );
                    SELECT COUNT(*) updated FROM @updated;
                `, [
                    String(complement.value ?? ''),
                    CondoAdminUserCommandService.ORIGEM_FRONT,
                    String(complement.id ?? ''),
                    user.idUsuario,
                ]);

                if (!Number(updated))
                    throw new CondoAdminUserRefusedError(`Complemento ${complement.id} não pertence ao usuário`);
            }

            await this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminUserCommandService.TASK_NOTE);
        });
    }

    /**
     * Tira o morador dos modulockers — de um só, ou de todos os do escopo.
     *
     * É a mesma remoção que o síndico faz pelo app
     * ({@link AppBffUserRemoveService}): o vínculo fica marcado como removido e
     * o cadastro continua inteiro. Uma remoção com duas implementações seria
     * duas verdades sobre o que acontece na base do Delphi.
     */
    async remove(uuid: string, modulockerId: string | undefined, scopedCondoIds?: string[]): Promise<void> {

        const user = await this.query.findByUuid(uuid, scopedCondoIds);

        const links = modulockerId
            ? user.links.filter((link) => link.uuidMcm === String(modulockerId).toLowerCase())
            : user.links;

        if (!links.length) throw new CondoAdminUserNotFoundError('Usuário não localizado');

        await this.remover.remove({
            userId: String(user.idUsuario),
            mcmIds: links.map((link) => link.idMcm),
        });
    }

    /** Pede de novo o envio do morador aos modulockers dele, sem mudar nada. */
    async send(uuid: string, scopedCondoIds?: string[]): Promise<void> {

        const user = await this.query.findByUuid(uuid, scopedCondoIds);

        await this.dataSource.transaction((tx) =>
            this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminUserCommandService.TASK_NOTE));
    }

    /**
     * Os modulockers do convite, cada um conferido contra o escopo.
     *
     * Um só fora do escopo recusa o convite inteiro como **não encontrado** —
     * a mesma resposta de modulocker inexistente.
     */
    private async resolveModulockers(
        modulockerIds: string[],
        scopedCondoIds?: string[],
    ): Promise<Array<{ idMcm: number }>> {

        const ids = [...new Set(modulockerIds.map((id) => String(id).toLowerCase()))];

        if (!ids.length) throw new CondoAdminUserRefusedError('Modulocker não informado');

        if (scopedCondoIds?.length === 0) throw new CondoAdminUserNotFoundError('Modulocker não localizado');

        const params: unknown[] = [...ids];
        const inIds = ids.map((_, index) => `@${index}`).join(', ');

        let scope = '1 = 1';

        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }

        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) IN ( ${inIds} ) AND ${scope}
        `, params);

        if ((rows?.length ?? 0) !== ids.length)
            throw new CondoAdminUserNotFoundError('Modulocker não localizado');

        /** A ordem é a do corpo: o primeiro é o que o Delphi usa para achar o síndico. */
        return ids.map((id) => ({ idMcm: Number(rows.find((row) => row.uuidMcm === id).IDMCM) }));
    }

    /**
     * O síndico ativo do modulocker e a regra de aprovação dele, como o
     * `SQL_CLIENTUSER` do Delphi com `FLUSERADM = 1` e vínculo ativo, bloqueado
     * ou sem estado.
     */
    private async readManager(idMcm: number): Promise<{ automaticApprove: boolean }> {

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.APROVACAOAUTOMATICA
            FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
            WHERE GU.FLUSERADM = 1 AND ISNULL(GU.STUSUARIO, 0) IN (0, 3) AND MD.IDMCM = @0
        `, [idMcm]) ?? [];

        if (!row) throw new CondoAdminUserRefusedError('Não foi localizado nenhum usuário ADM');

        return { automaticApprove: Number(row.APROVACAOAUTOMATICA ?? 0) === 1 };
    }

    /** `INSERENEWUSER` do Delphi. */
    private async createUser(
        tx: EntityManager,
        phone: string,
        tokenHash: string,
        code: string,
        idMcm: number,
    ): Promise<number> {

        const [inserted] = await tx.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, IDREST )
            VALUES ( @0, @1, GETUTCDATE(), @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [phone, tokenHash, idMcm, code, CondoAdminUserCommandService.ORIGEM_FRONT]) ?? [];

        const idUsuario = Number(inserted?.ID);

        if (!idUsuario) throw new Error('Erro na gravação do usuário');

        return idUsuario;
    }

    /**
     * `UPDATENEWUSER` e `UPDATEGRUPOSTATUS` do Delphi, para quem já existe: novo
     * código, e os vínculos dos modulockers do convite voltam a valer —
     * aprovados, ou aguardando o síndico se o modulocker não aprova sozinho.
     */
    private async reinvite(
        tx: EntityManager,
        idUsuario: number,
        tokenHash: string,
        code: string,
        mcms: Array<{ idMcm: number }>,
        manager: { automaticApprove: boolean },
    ): Promise<number> {

        await tx.query(`
            UPDATE MLUSUARIO
            SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDPARENTMCM = @1, TOKENEMERGENCIAL = @2,
                IDSTAPP = 1, IDREST = @3
            WHERE IDUSUARIO = @4
        `, [tokenHash, mcms[0].idMcm, code, CondoAdminUserCommandService.ORIGEM_FRONT, idUsuario]);

        await tx.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDREST = @2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND MD.IDMCM IN ( ${mcms.map((mcm) => mcm.idMcm).join(', ')} )
        `, [
            idUsuario,
            manager.automaticApprove
                ? CondoAdminUserCommandService.STATUS_ACTIVE
                : CondoAdminUserCommandService.STATUS_WAITING,
            CondoAdminUserCommandService.ORIGEM_FRONT,
        ]);

        return idUsuario;
    }

    /**
     * O morador dentro de um modulocker: vínculo com o grupo (se ainda não
     * houver), endereço copiado do endereço de instalação e as linhas vazias de
     * complemento que o app preenche. Já tendo endereço naquele modulocker, o
     * Delphi para no vínculo.
     */
    async enroll(tx: EntityManager, idUsuario: number, idMcm: number): Promise<void> {

        const linked = await tx.query(`
            SELECT GU.IDGRUPOUSUARIO
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm]);

        if (!linked?.length) {

            /** `SQL_MCMGRU`: o grupo em que estão os moradores daquele modulocker. */
            const [group] = await tx.query(`
                SELECT TOP 1 GU.IDGRUPOUSUARIO
                FROM MLGRUPOUSUARIO_MLUSUARIO GU
                    JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @0
                ORDER BY ISNULL(GU.FLUSERADM, 0) DESC
            `, [idMcm]) ?? [];

            if (!group) throw new CondoAdminUserRefusedError(`Modulocker ${idMcm} sem grupo de usuários`);

            await tx.query(`
                INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, IDREST )
                VALUES ( @0, @1, @2 )
            `, [Number(group.IDGRUPOUSUARIO), idUsuario, CondoAdminUserCommandService.ORIGEM_FRONT]);
        }

        const hasAddress = await tx.query(`
            SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0 AND IDMCM = @1
        `, [idUsuario, idMcm]);

        if (hasAddress?.length) return;

        /** `SQL_MCMEND`: o endereço de instalação do modulocker. */
        const [address] = await tx.query(`
            SELECT E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLMCM M
                JOIN MLENDERECO E ON ( E.IDENDERECO = M.IDENDERECO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];

        if (!address) throw new CondoAdminUserRefusedError(`Modulocker ${idMcm} sem endereço de instalação`);

        const [inserted] = await tx.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [address.LOGRADOURO, address.NUMERO, address.BAIRRO, address.CEP, address.IDCIDADE]) ?? [];

        const idEndereco = Number(inserted?.ID);

        if (!idEndereco) throw new Error('Erro na gravação do endereço');

        /** `SQL_CLIENTCOMPLMCM`: um complemento vazio por tipo do modulocker. */
        await tx.query(`
            INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
            SELECT DISTINCT @0, MC.IDTIPOCOMPLEMENTO, @2
            FROM MLMCM_MLTIPOCOMPLEMENTO MC
            WHERE MC.IDMCM = @1
        `, [idEndereco, idMcm, CondoAdminUserCommandService.ORIGEM_FRONT]);

        await tx.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);
    }
}
