import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppUserSaveComplement,
    AppUserSaveRequest,
    AppUserSaveResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-save.interface";

/** O corpo nao serve: telefone curto, usuario inexistente ou complemento fora do padrao. */
export class AppUserSaveRefusedError extends Error {}

/**
 * A gravacao do morador vinda do `PUT /api_mobile/clientUserApp`.
 *
 * Reproduz `TclientUserApp.Update` (`Model.clientUser.pas:5334`), que e o passo
 * que fecha o cadastro: o app manda o nome e os complementos escolhidos na tela
 * e recebe de volta a chave de dados.
 *
 * **A chave nao e gerada aqui.** Ela ja foi sorteada no
 * `ews027_appRenewGuid`, que o app chama no passo anterior; aqui ela so e lida
 * e devolvida. Inverter a ordem faria o app guardar uma chave que a proxima
 * chamada substituiria.
 */
@Injectable()
export class AppBffUserSaveService {

    private readonly logger = new Logger(AppBffUserSaveService.name);

    /** O mesmo piso do Delphi. Telefone menor que isso nao e telefone. */
    private static readonly MIN_PHONE_LENGTH = 10;

    /** `tcNotifUser` do `TTypeCmd` legado: ha novidade de usuario neste MCM. */
    private static readonly TASK_NOTIFY_USER = 1;

    /** `STUSUARIO` do vinculo aguardando o sindico, o mesmo da ativacao sem aprovacao automatica. */
    private static readonly LINK_WAITING = 4;

    /** `STTASK` pendente. E por ele que o consumidor da fila acha a tarefa. */
    private static readonly TASK_PENDING = 0;

    /**
     * O que fica no `OBS` da fila.
     *
     * O Delphi grava `'Rest App TclientUserApp.Update'`. Aqui o texto diz o
     * servico de origem de proposito: quem for olhar a `MLTASKTRAY` para
     * entender por que um armario recebeu comando precisa distinguir a tarefa
     * que veio do Delphi da que veio daqui. Nada consome esse campo — o
     * consumidor filtra por `STTASK` e despacha por `TPTASK`.
     */
    private static readonly TASK_NOTE = 'ews027 appUserSave';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async save(request: AppUserSaveRequest): Promise<AppUserSaveResult> {

        if ((request?.phone ?? '').length < AppBffUserSaveService.MIN_PHONE_LENGTH)
            throw new AppUserSaveRefusedError('Telefone Invalido');

        const guid = await this.readGuid(request.idUsuario);

        /**
         * **So os condominios que sao deste lado.**
         *
         * O ews044 manda o mesmo corpo para as duas plataformas, e um item do
         * `MCMLIST` pode ser da nova. O escalar do morador — nome, telefone,
         * aparelho — vale para os dois lados e continua sendo gravado; o que
         * nao pode atravessar e o complemento: o `IDCOMPLEMENTO` do corpo e da
         * numeracao de quem o emitiu, e um `UPDATE MLCOMPLEMENTO` por ele
         * reescreveria o complemento de **outro** morador daqui.
         *
         * Ignorar em silencio, e nao recusar: a chamada e a mesma para os dois
         * lados, e um erro aqui derrubaria a gravacao que deu certo la.
         */
        const doLegado = await this.mcmListOfThisPlatform(request);

        await this.assertComplementsInStandard(doLegado, request.idUsuario);

        await this.updateUser(request);

        const editados = await this.mcmsWithEditedUnit(doLegado, request.idUsuario);

        await this.saveComplements(doLegado, request.idUsuario);

        await this.backToApproval(editados, request.idUsuario);

        await this.notifyModulocker(request.idUsuario);

        return { guid };
    }

    /**
     * Avisa o equipamento de que este morador mudou.
     *
     * **Sem isto o cadastro nao chega ao armario.** Gravar `MLUSUARIO` e os
     * complementos deixa o morador no banco e mais nada: quem leva a novidade
     * ao equipamento e a fila de comandos legada. O `ServerModulockerTaskQueue`
     * faz polling de `MLTASKTRAY` por `STTASK = 0`, resolve os MCM do usuario e
     * enfileira em `MLQUEUECMD` um `{"action": 0}` para cada um — e o
     * equipamento entao puxa a lista.
     *
     * E o passo final do `TclientUserApp.Update`
     * (`Model.clientUser.pas:5622`), com o mesmo `TPTASK`/`STTASK`. O bloco de
     * deduplicacao por minuto que existia no `SQL_INSERTTASK` esta comentado no
     * fonte, com a nota "retirado o controle de tempo"
     * (`utils/ConstantesSQL.pas:1156`); nao se reproduz o que esta desligado.
     *
     * A falha aqui **nao desfaz o cadastro**: o morador ja esta gravado e a
     * resposta ao app ja tem a chave de dados. Derrubar a chamada faria o app
     * repetir o `PUT` inteiro por causa de um aviso, e o Delphi tambem trata
     * esse enfileiramento como efeito posterior.
     */
    private async notifyModulocker(idUsuario: number): Promise<void> {

        try {

            await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 )
            `, [
                AppBffUserSaveService.TASK_NOTIFY_USER,
                AppBffUserSaveService.TASK_PENDING,
                idUsuario,
                AppBffUserSaveService.TASK_NOTE,
            ]);

        } catch (error) {

            this.logger.error(
                `Morador ${idUsuario} gravado, mas o aviso ao modulocker nao foi enfileirado`
                + ` -> ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
            );
        }
    }

    /**
     * Os modulockers do corpo que existem **aqui**.
     *
     * O `IDMCM` da plataforma nova vem deslocado da faixa do legado, mas a
     * faixa nao e contrato: o que decide e a linha existir em `MLMCM`.
     */
    private async mcmListOfThisPlatform(
        request: AppUserSaveRequest,
    ): Promise<AppUserSaveRequest['mcmList']> {

        const daqui: AppUserSaveRequest['mcmList'] = [];

        for (const mcm of request.mcmList ?? []) {

            const rows = await this.dataSource.query(
                `SELECT IDMCM FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0`,
                [mcm.idMcm],
            );

            if (rows?.length) daqui.push(mcm);
            else this.logger.debug(`Modulocker ${mcm.idMcm} nao e do legado, complementos ignorados`);
        }

        return daqui;
    }

    private async readGuid(idUsuario: number): Promise<string> {

        const rows = await this.dataSource.query(
            `SELECT GUID FROM MLUSUARIO WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) throw new AppUserSaveRefusedError('Usuario nao localizado.');

        return rows[0].GUID ?? '';
    }

    /**
     * O complemento escolhido tem que estar no padrao do modulocker, com as
     * tolerancias do Delphi (`Model.clientUser.pas:5930-6075`):
     *
     * - tipo `SOMENTENUMERO` aceita qualquer valor, e o que nao e inteiro
     *   diferente de zero e gravado como `'0'`;
     * - os demais aceitam um dos valores cadastrados, **ou** passam quando o
     *   valor enviado ou algum valor do padrao daquele tipo e vazio — "usuario
     *   antigo, cadastrado antes da definicao de complemento padrao";
     * - tipo que nao aparece no padrao passa.
     */
    private async assertComplementsInStandard(
        mcmList: AppUserSaveRequest['mcmList'],
        idUsuario: number,
    ): Promise<void> {

        for (const mcm of mcmList ?? []) {

            if (!mcm.complements?.length) continue;

            const standard = await this.dataSource.query(`
                SELECT DISTINCT MP.IDTIPOCOMPLEMENTO, MP.VLCOMPLEMENTO, MP.SOMENTENUMERO
                FROM MLMCM_COMPLEMENTOPADRAO MP WITH(NOLOCK)
                    JOIN MLMCM M WITH(NOLOCK) ON MP.IDENDERECO = M.IDENDERECO
                    JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                    JOIN MLUNIDADELOGICA UL ON ( MD.IDMODULE = UL.IDMODULE )
                    JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                    JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO )
                WHERE M.IDMCM = @0 AND GU.IDUSUARIO = @1
                    AND ISNULL(GU.STUSUARIO, 0) <> 2
            `, [mcm.idMcm, idUsuario]);

            if (!standard?.length) continue;

            for (const complement of mcm.complements) {
                if (!AppBffUserSaveService.inStandard(complement, standard))
                    throw new AppUserSaveRefusedError('Complemento fora do padrao definido.');
            }
        }
    }

    private static inStandard(
        complement: AppUserSaveComplement,
        standard: { IDTIPOCOMPLEMENTO: number; VLCOMPLEMENTO: string; SOMENTENUMERO: number }[],
    ): boolean {

        const ofKind = standard
            .filter((row) => Number(row.IDTIPOCOMPLEMENTO) === complement.idTipoComplemento);

        if (!ofKind.length) return true;

        const value = complement.value ?? '';

        if (ofKind.some((row) => Number(row.SOMENTENUMERO ?? 0) === 1)) {
            /** O `StrToIntDef(valor, 0) = 0` do Delphi: nao numero, ou zero, vira `'0'`. */
            if (!/^[+-]?\d+$/.test(value) || Number(value) === 0) complement.value = '0';

            return true;
        }

        if (ofKind.some((row) => (row.VLCOMPLEMENTO ?? '') === value)) return true;

        return value === '' || ofKind.some((row) => (row.VLCOMPLEMENTO ?? '') === '');
    }

    /**
     * `IDSTAPP = 2` marca o app como instalado, e e o que a tela de gestao le.
     *
     * A senha local (`SENHA`) fica de fora de proposito: o Delphi a tirou do
     * `UPDATE` e deixou o campo antigo comentado. Reintroduzi-la apagaria a
     * senha de quem tem uma, porque o app nao a manda neste corpo.
     *
     * **O `3` fica**: o Delphi (`TclientUserApp.Update`) grava `2` sem
     * condicao; aqui, por decisao de produto, so o desbloqueio tira o
     * bloqueado do `3`.
     */
    private async updateUser(request: AppUserSaveRequest): Promise<void> {

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET NMUSUARIO = @0, TELEFONE = @1, OBS = @2, SYSTEMOP = @3, VERSIONOP = @4,
                FLCADEIRANTE = @5, FLRECEIVEINCOMMONBOXES = @6, TOKEN = @7,
                IDSTAPP = CASE WHEN IDSTAPP = 3 THEN 3 ELSE 2 END, IDUSUARIOREST = @8, IDREST = 2
            WHERE IDUSUARIO = @8
        `, [
            request.name ?? '',
            request.phone,
            request.notes ?? '',
            request.appOS ?? '',
            request.appVersion ?? '',
            request.isHandicap ? 1 : 0,
            request.receiveInCommonBoxes ? 1 : 0,
            request.firebaseToken ?? '',
            request.idUsuario,
        ]);
    }

    /**
     * Os modulockers do corpo em que o morador **trocou** de unidade.
     *
     * Lido antes de gravar, porque a gravacao sobrescreve o valor antigo. So
     * conta como troca o complemento que ja existe (`idComplemento > 0`) e que
     * tinha valor gravado diferente do novo, comparados sem espaco nas pontas.
     * Valor gravado vazio e o primeiro preenchimento depois da ativacao, e
     * complemento novo (`idComplemento = 0`) e insercao: nenhum dos dois e
     * edicao, e devolver o morador a aprovacao ai travaria o cadastro recem
     * aprovado.
     */
    private async mcmsWithEditedUnit(
        mcmList: AppUserSaveRequest['mcmList'],
        idUsuario: number,
    ): Promise<number[]> {

        const editados: number[] = [];

        for (const mcm of mcmList ?? []) {

            const existentes = (mcm.complements ?? []).filter((c) => c.idComplemento > 0);

            if (!existentes.length) continue;

            const gravados: { IDCOMPLEMENTO: number; VLCOMPLEMENTO: string }[] = await this.dataSource.query(`
                SELECT C.IDCOMPLEMENTO, C.VLCOMPLEMENTO
                FROM MLCOMPLEMENTO C WITH(NOLOCK)
                    JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDENDERECO = C.IDENDERECO )
                WHERE UE.IDUSUARIO = @0 AND UE.IDMCM = @1
            `, [idUsuario, mcm.idMcm]) ?? [];

            const trocou = existentes.some((complement) => {

                const antes = (gravados
                    .find((row) => Number(row.IDCOMPLEMENTO) === complement.idComplemento)
                    ?.VLCOMPLEMENTO ?? '').trim();

                return antes !== '' && antes !== (complement.value ?? '').trim();
            });

            if (trocou) editados.push(mcm.idMcm);
        }

        return editados;
    }

    /**
     * **Excecao ao Delphi, por decisao do usuario.** O `TclientUserApp.Update`
     * grava a troca de unidade e deixa o vinculo como estava; aqui, o morador
     * aprovado que troca de unidade volta a aguardar o sindico naquele
     * modulocker, porque a aprovacao foi dada para a unidade antiga.
     *
     * So vale onde a entrada depende do sindico: com `APROVACAOAUTOMATICA = 1`
     * a ativacao ja aprova sozinha, e voltar a `4` so faria o morador esperar
     * uma aprovacao que ninguem vai dar. O recorte do `UPDATE` preserva quem
     * esta bloqueado (`3`), removido (`2`) ou ja pendente (`4`), e o sindico do
     * modulocker (`FLUSERADM = 1`), que nao aprova a si mesmo. Os demais
     * modulockers do morador nao mudam.
     *
     * O equipamento fica sabendo pelo aviso de `notifyModulocker`: a lista que
     * ele puxa manda todo vinculo diferente de `0` como removido.
     */
    private async backToApproval(idMcms: number[], idUsuario: number): Promise<void> {

        for (const idMcm of idMcms) {

            const rows = await this.dataSource.query(`
                SELECT ISNULL(APROVACAOAUTOMATICA, 0) AS APROVACAOAUTOMATICA
                FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0
            `, [idMcm]);

            if (Number(rows?.[0]?.APROVACAOAUTOMATICA ?? 0) === 1) continue;

            await this.dataSource.query(`
                UPDATE GU SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @1, GU.IDREST = 2
                FROM MLGRUPOUSUARIO_MLUSUARIO GU
                    JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @0 AND GU.IDUSUARIO = @1
                    AND ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 0
            `, [idMcm, idUsuario, AppBffUserSaveService.LINK_WAITING]);
        }
    }

    private async saveComplements(
        mcmList: AppUserSaveRequest['mcmList'],
        idUsuario: number,
    ): Promise<void> {

        for (const mcm of mcmList ?? []) {

            for (const complement of mcm.complements ?? []) {

                if (complement.idComplemento > 0) {

                    await this.dataSource.query(`
                        UPDATE MLCOMPLEMENTO
                        SET VLCOMPLEMENTO = @0, IDUSUARIOREST = @1, IDREST = 2
                        WHERE IDCOMPLEMENTO = @2
                    `, [complement.value, idUsuario, complement.idComplemento]);

                    continue;
                }

                await this.dataSource.query(`
                    INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, IDUSUARIOREST, IDREST )
                    VALUES ( @0, @1, @2, @3, 2 )
                `, [
                    complement.idEndereco,
                    complement.idTipoComplemento,
                    complement.value,
                    idUsuario,
                ]);
            }
        }
    }
}
