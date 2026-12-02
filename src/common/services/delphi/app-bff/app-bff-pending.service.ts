import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { randomUUID } from "crypto";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchTracker } from "../condo-admin/modulocker-dispatch-tracker";
import {
    AppBffPendingAuthorization,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusFcmMessageService } from "src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";

/**
 * As autorizacoes que esperam o sindico.
 *
 * Reproduz `TApprovedUSers.setApproved` e `setRefused`
 * (`Model.clientUser.pas:7960` e `:8057`), que sao o que roda hoje nesta base.
 *
 * O vinculo com o grupo do modulocker nasce em `0` quando o equipamento tem
 * aprovacao automatica e em `4` quando nao tem; `4` e o que a tela mostra.
 */
@Injectable()
export class AppBffPendingService {

    /** Estado do vinculo, como o Delphi grava: 0 aprovado, 4 aguardando, 5 recusado. */
    private static readonly APROVADO = 0;
    private static readonly AGUARDANDO = 4;
    private static readonly RECUSADO = 5;

    /** `IDSTAPP = 3` e o cadastro que ainda espera a associacao. */
    private static readonly APP_AGUARDANDO = 3;

    /** Com token de push guardado o app entra como 2; sem ele, como 1. */
    private static readonly APP_COM_TOKEN = 2;
    private static readonly APP_SEM_TOKEN = 1;

    /** O piso de tamanho do token que o Delphi usa para decidir entre 2 e 1. */
    private static readonly MIN_TOKEN_LENGTH = 20;

    /** `tcNotifUser` do `TTypeCmd` legado: ha novidade de usuario neste MCM. */
    private static readonly TASK_NOTIFY_USER = 1;
    private static readonly TASK_PENDING = 0;
    private static readonly TASK_NOTE = 'ews027 appBffPendingDecide';

    /** A aplicacao do app do morador, cadastrada no ews003. */
    private static readonly APLICACAO = 'modulocker-condo';

    private readonly logger = new Logger(AppBffPendingService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly fcm: BusFcmMessageService,
        private readonly userIdentity: UserIdentityService,
    ) { }

    /**
     * Quem espera o sindico numa instalacao.
     *
     * Lista vazia e resposta boa: instalacao sem pendente e o caso comum, e a
     * rota do app devolve 204 nesse caso.
     *
     * O `IDSITE` e `varchar(32)` (`CNP-260511`), nao numero.
     *
     * **Sai quem esta em 3 ou em 4**, como o `IN (3,4)` do Delphi
     * (`Model.clientUser.pas:7866`): `4` e quem espera a aprovacao e `3` e o
     * cadastro que parou esperando o vinculo. Filtrar so o `4` escondia metade
     * da fila do sindico.
     *
     * **Destinatario sem nome nao sai**, tambem como la — e o
     * `U.NMUSUARIO IS NOT NULL` da mesma linha.
     */
    async list(idSite: string): Promise<AppBffPendingAuthorization[]> {

        const rows = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, MD.IDMCM, MC.DSMCM,
                   UPPER(TC.DSCOMPLEMENTO) DSCOMPLEMENTO, UPPER(CP.VLCOMPLEMENTO) VLCOMPLEMENTO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( GU.IDUSUARIO = U.IDUSUARIO AND GU.STUSUARIO IN ( @1, @2 ) )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDMCM = MD.IDMCM )
                JOIN MLINSTALL INS WITH(NOLOCK) ON ( INS.IDINSTALL = MC.IDINSTALL )
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = MD.IDMCM )
                JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
            WHERE INS.IDSITE = @0 AND U.NMUSUARIO IS NOT NULL
            ORDER BY U.NMUSUARIO, CP.ORDEM
        `, [
            idSite,
            AppBffPendingService.AGUARDANDO,
            AppBffPendingService.APP_AGUARDANDO,
        ]);

        /**
         * O complemento e a cadeia inteira, e nao um degrau.
         *
         * O Delphi percorre o dataset concatenando `DSCOMPLEMENTO` e
         * `VLCOMPLEMENTO` de cada linha do mesmo destinatario, em `CP.ORDEM`, e
         * entrega um texto so: `APTO 101 BLOCO A`. Por isso a consulta traz uma
         * linha por degrau e a juncao acontece aqui.
         *
         * **Sem aparar nem pular vazio**, como o Delphi: cada degrau e
         * `rotulo + ' ' + valor`, e o valor vazio deixa o espaco (`APTO  TORRE `,
         * capturado no Delphi de dev).
         */
        const porDestinatario = new Map<string, AppBffPendingAuthorization>();

        for (const row of (rows ?? []) as Record<string, unknown>[]) {

            const chave = `${row.IDUSUARIO}:${row.IDMCM}`;
            const degrau = `${String(row.DSCOMPLEMENTO ?? '')} ${String(row.VLCOMPLEMENTO ?? '')}`;

            const ja = porDestinatario.get(chave);

            if (ja) {
                ja.complement = ja.complement !== '' ? `${ja.complement} ${degrau}` : degrau;
                continue;
            }

            porDestinatario.set(chave, {
                userId: String(row.IDUSUARIO ?? ''),
                mcmRef: String(row.IDMCM ?? ''),
                name: String(row.NMUSUARIO ?? ''),
                phone: String(row.TELEFONE ?? ''),
                complement: degrau,
                mcmName: String(row.DSMCM ?? ''),
            });
        }

        return [...porDestinatario.values()];
    }

    /**
     * A decisao do sindico, item a item, como o Delphi a executa.
     *
     * **Aprovar e recusar nao sao a mesma escrita com o valor trocado.** A
     * aprovacao reativa o cadastro e avisa o equipamento; a recusa marca o
     * vinculo e **apaga o morador do legado**. Ver {@link approve} e
     * {@link refuse}.
     *
     * Devolve quantos itens a decisao alcancou.
     */
    async decide(
        items: { userId: string; mcmRef: string }[],
        approved: boolean,
        decidedBy: number,
    ): Promise<number> {

        let alcancados = 0;

        for (const item of items ?? []) {

            const idUsuario = Number(item.userId);
            const idMcm = Number(item.mcmRef);

            if (!idUsuario || !idMcm) continue;

            if (approved) await this.approve(idUsuario, idMcm, decidedBy);
            else await this.refuse(idUsuario, idMcm, decidedBy);

            alcancados += 1;
        }

        if (alcancados && approved) await this.notifyModulocker(items[0].userId);

        this.logger.log(
            `${approved ? 'Aprovadas' : 'Recusadas'} ${alcancados} autorizacao(oes) pelo sindico`,
        );

        return alcancados;
    }

    /**
     * `setApproved`: solta o vinculo e reativa o cadastro do app.
     *
     * O aviso ao morador sai para todo aprovado, e nao so para quem esperava em
     * `IDSTAPP = 3`, como no Delphi.
     */
    private async approve(idUsuario: number, idMcm: number, decidedBy: number): Promise<void> {

        await this.dataSource.query(`
            UPDATE GU
            SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @3, GU.IDREST = 2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLUSUARIO U ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm, AppBffPendingService.APROVADO, decidedBy]);

        const [usuario] = await this.dataSource.query(
            `SELECT TOKEN, TELEFONE, IDUSUARIO, IDSTAPP, GUID FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        ) ?? [];

        await this.avisa(idUsuario, String(usuario?.TOKEN ?? ''), AppBffPendingService.APROVADO);

        /**
         * So o cadastro que ainda esperava a associacao e reativado.
         *
         * `IDSTAPP = 3` e quem parou esperando; quem ja estava dentro nao tem o
         * `GUID` trocado — trocar invalidaria a chave que o aparelho guarda.
         */
        if (Number(usuario?.IDSTAPP) !== AppBffPendingService.APP_AGUARDANDO) return;

        const token = String(usuario?.TOKEN ?? '');
        const idStApp = token.length > AppBffPendingService.MIN_TOKEN_LENGTH
            ? AppBffPendingService.APP_COM_TOKEN
            : AppBffPendingService.APP_SEM_TOKEN;

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = @1, GUID = @2, IDUSUARIOREST = @3, IDREST = 2
            WHERE IDUSUARIO = @0
        `, [idUsuario, idStApp, randomUUID(), decidedBy]);

        /** O Delphi solta junto os vinculos em 3, e nao so o do modulocker decidido. */
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = 2
            WHERE STUSUARIO = 3 AND IDUSUARIO = @0
        `, [idUsuario, AppBffPendingService.APROVADO, decidedBy]);
    }

    /**
     * `setRefused`, com o alcance do vinculo: marca com `STUSUARIO = 5` o vinculo
     * daquele modulocker. Cada vinculo e uma pendencia, entao o morador que
     * ainda tem vinculo valido em outro modulocker continua cadastrado.
     *
     * So quando nao sobra vinculo valido o morador e apagado do legado, como o
     * Delphi faz: credenciais, transacoes, locacoes, log, acesso de gestao,
     * enderecos, vinculos e a propria `MLUSUARIO`.
     *
     * **A linha da conta da plataforma nova nao e apagada.** Ela e o
     * `IDUSUARIO` que o app carrega tambem para os condominios de la, cujos
     * vinculos ficam nas linhas dos destinatarios. Apagar derrubava o login da
     * pessoa nos dois lados; o vinculo recusado fica em `STUSUARIO = 5`.
     *
     * O aviso ao morador sai antes de apagar, porque o token mora na
     * `MLUSUARIO` que o apagamento leva.
     */
    private async refuse(idUsuario: number, idMcm: number, decidedBy: number): Promise<void> {

        await this.dataSource.query(`
            UPDATE GU
            SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @3, GU.IDREST = 2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLUSUARIO U ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm, AppBffPendingService.RECUSADO, decidedBy]);

        const [usuario] = await this.dataSource.query(
            `SELECT TOKEN, TELEFONE FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        ) ?? [];

        await this.avisa(idUsuario, String(usuario?.TOKEN ?? ''), AppBffPendingService.RECUSADO);

        const [vinculos] = await this.dataSource.query(`
            SELECT COUNT(*) AS RESTANTES
            FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND STUSUARIO <> @1
        `, [idUsuario, AppBffPendingService.RECUSADO]) ?? [];

        if (Number(vinculos?.RESTANTES) > 0) return;

        if (await this.userIdentity.accountOwnerOf(String(usuario?.TELEFONE ?? '')) === idUsuario) return;

        await this.dataSource.query(`
            DECLARE @IDUSUARIO INT = @0
            BEGIN TRAN
            BEGIN TRY
                DELETE FROM MLCREDENCIAL WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLCREDENCIAL
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLLOGTRANSACAO
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLLOCACAO
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO
                DELETE FROM MLUSUARIOADMACESSO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO_MLINTEGRADOR WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO WHERE IDUSUARIO = @IDUSUARIO
                COMMIT TRAN
            END TRY
            BEGIN CATCH
                ROLLBACK TRAN
            END CATCH
        `, [idUsuario]);
    }

    /**
     * O aviso da decisao ao morador, pelo ews003.
     *
     * **Falha dele nao desfaz a decisao**, que ja esta gravada. Morador sem
     * token de push nao tem como ser avisado.
     */
    private async avisa(idUsuario: number, token: string, stUser: number): Promise<void> {

        if (!token) return;

        try {

            await this.fcm.sendAdmAuthorization({
                application: AppBffPendingService.APLICACAO,
                token,
                correlationId: String(idUsuario),
                stUser,
            });

        } catch (error) {

            this.logger.warn(
                `Decisao gravada para o usuario ${idUsuario}, mas o aviso ao morador nao saiu -> ${
                    error instanceof Error ? error.message : error
                }`,
            );
        }
    }

    /**
     * Avisa o equipamento de que houve novidade de usuario.
     *
     * O Delphi enfileira uma vez por lote, com o **primeiro** morador da lista,
     * e ignora falha da fila — a decisao ja esta gravada, e perder o aviso e
     * menos pior que devolver erro ao sindico.
     */
    private async notifyModulocker(userId: string): Promise<void> {

        try {

            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffPendingService.TASK_NOTIFY_USER,
                AppBffPendingService.TASK_PENDING,
                Number(userId),
                AppBffPendingService.TASK_NOTE,
            ]) ?? [];

            ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffPendingService.TASK_NOTIFY_USER,
                idUsuario: Number(userId),
            });

        } catch (error) {

            this.logger.warn(
                `Decisao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`,
            );
        }
    }
}
