import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffCancelDeliveryRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusLegacyPurgeBoxService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-purge-box/legacy-purge-box.service";
import { BusFcmMessageService } from "src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";

/** A entrega, o equipamento e o morador que sera avisado. */
interface Alvo {
    serial: string;
    box: number;
    idBox: string;
    locker: string;
    token: string;
    /** `STTRANSACAO` antes do cancelamento. */
    status: number;
    nome: string;
    telefone: string;
    /** `DSINSTALL : DSMCM`, como a mensagem do Delphi mostra o modulocker. */
    local: string;
    /** `NOTIFYWPP` do morador, `FLGNOTIF` da entrega e `BLOCK WHATSAPP` do modulocker, juntos. */
    avisaPorWhatsApp: boolean;
    /** Horas do fuso do condominio sobre o UTC (`MLFUSOHORARIO.GMT`). */
    gmt: number;
    /** `UUIDTRANSACAO`: o `transactionId` do ews003 e uuid, e nao o `IDTRANSACAO`. */
    uuidTransacao: string;
}

/** Quem pediu nao e administrador ativo daquele modulocker, ou a entrega nao existe. */
export class CancelNotAllowedError extends Error {}

/** O equipamento nao liberou a caixa. */
export class BoxNotReleasedError extends Error {}

/**
 * O cancelamento de uma entrega pelo sindico, na base legada.
 *
 * Reproduz o `CancelDelivery` do Delphi (`Model/Model.Transaction.pas:612`), que
 * serve o `POST /api_mobile/transaction/CancelDelivery`.
 *
 * **A ordem importa, e nao e a de uma escrita comum**: a caixa e liberada no
 * equipamento *antes*, e o banco so muda com o aceite dele. Cancelar no banco
 * uma entrega cuja porta continua trancada deixaria a encomenda presa sem dono —
 * o morador nao a ve mais, e o sindico acha que resolveu.
 *
 * Quem fala com o equipamento e o ews005. Aqui fica o que e do legado: a regra
 * de quem pode cancelar, a traducao `IDMCM` -> `SNMCM` e as escritas.
 *
 * O aviso ao morador sai pelo ews003, depois da gravacao. O Delphi manda o push
 * aqui tambem, mas o template dele tem onze marcadores para nove argumentos
 * (`Model.Transaction.pas:5885`) e estoura no `Format` — na pratica o morador
 * nunca foi avisado.
 *
 * O WhatsApp e o do `SenderPushNotification` do Delphi (`FraseWpp1CancelDelivery`,
 * `Model.Transaction.pas:4901`), com as mesmas tres condicoes. Entrega que estava
 * com a porta ou o box pendente (7 ou 8) nao gera WhatsApp: o morador nunca
 * foi avisado de que ela chegou.
 */
@Injectable()
export class AppBffDeliveryCancelService {

    private readonly logger = new Logger(AppBffDeliveryCancelService.name);

    private static readonly OPERACAO_CANCELADA_BACKOFFICE = 12;

    /** `STTRANSACAO` da operacao abortada, como o Delphi a numera. */
    private static readonly OPERACAO_ABORTADA = 9;

    /** Entrega ja retirada: o Delphi nao a reabre nem para abortar. */
    private static readonly RETIRADA = 5;

    private static readonly OBSERVACAO = 'CANCELAMENTO REALIZADO PELO ADM';

    private static readonly OBSERVACAO_CANCELADA_BACKOFFICE = 'CANCELAMENTO REALIZADO PELO BACKOFFICE VIA NODEJS';

    /** `AGUARDANDO_RESOLUCAO_PORTA` e `APROVACAO_PENDENTE_BOX_ABERTO`. */
    private static readonly PENDENTES = [7, 8];

    /** A aplicacao do app do morador, cadastrada no ews003. */
    private static readonly APLICACAO = 'modulocker-condo';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly purgeBox: BusLegacyPurgeBoxService,
        private readonly fcm: BusFcmMessageService,
        private readonly wpp: BusWppMessageService,
    ) { }

    async cancel(request: AppBffCancelDeliveryRequest): Promise<void> {

        const idTransacao = Number(request?.transactionId);
        const idUsuario = Number(request?.requesterId);

        if (!idTransacao || !idUsuario) {
            throw new CancelNotAllowedError(
                'Verifique se o usuario e administrador ou se a transacao existe.',
            );
        }

        const alvo = await this.target(idTransacao, idUsuario);

        await this.execute(idTransacao, alvo, `administrador ${idUsuario}`);
    }

    /**
     * O cancelamento pedido pelo console da plataforma.
     *
     * **A diferenca esta em quem autoriza, e so nisso.** No app, quem pode
     * cancelar e o sindico com `FLUSERADM` naquele modulocker, e o proprio
     * legado responde isso. Pelo console, quem responde e a plataforma: perfil
     * na sessao e escopo de condominio, conferidos antes de chegar aqui. Pedir a
     * segunda checagem ao legado barraria o operador de backoffice, que nao tem
     * — nem deveria ter — cadastro de sindico no Delphi.
     *
     * O efeito no legado e **identico** ao do app: mesma liberacao da caixa,
     * mesmas tres escritas, mesmo aviso ao morador. Quem executou fica no audit
     * log da plataforma, com nome e id da sessao.
     */
    async cancelFromPlatform(idTransacao: number, operador: string): Promise<void> {

        if (!idTransacao)
            throw new CancelNotAllowedError('Transacao invalida.');

        const alvo = await this.targetByDelivery(idTransacao);

        await this.execute(idTransacao, alvo, operador);
    }

    /**
     * O cancelamento em si, depois de resolvido o alvo.
     *
     * **A ordem importa, e nao e a de uma escrita comum**: a caixa e liberada no
     * equipamento antes, e o banco so muda com o aceite dele.
     */
    private async execute(idTransacao: number, alvo: Alvo, operador: string): Promise<void> {

        const resposta = await this.purgeBox.purgeBox({
            serialNumber: alvo.serial,
            /** O Delphi manda o `IDTRANSACAO` como `tid`, e o device o ecoa. */
            tid: idTransacao,
            box: alvo.box,
        });

        if (!resposta?.ok) {
            throw new BoxNotReleasedError(resposta?.message || 'Falha ao acessar MCM');
        }

        await this.settle(idTransacao);

        this.logger.log(`Entrega ${idTransacao} cancelada por ${operador}`);

        await this.avisa(idTransacao, alvo);

        await this.avisaPorWhatsApp(idTransacao, alvo);
    }

    /**
     * A entrega, a caixa e o equipamento — sem perguntar quem esta pedindo.
     *
     * E a mesma consulta do {@link target}, sem os tres joins que provam o
     * vinculo de sindico. Vale so para o caminho do console, onde a autorizacao
     * ja aconteceu na plataforma.
     *
     * `ORDER BY L.IDLOCACAO DESC` porque a transacao pode ter mais de uma
     * locacao, e quem manda e a corrente — a ultima.
     */
    private async targetByDelivery(idTransacao: number): Promise<Alvo> {

        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 ${AppBffDeliveryCancelService.COLUNAS}
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                ${AppBffDeliveryCancelService.JUNCOES_DO_AVISO}
            WHERE L.IDTRANSACAO = @0
            ORDER BY L.IDLOCACAO DESC
        `, [idTransacao]) ?? [];

        if (!linha)
            throw new CancelNotAllowedError('Transacao sem caixa ocupada no legado.');

        return AppBffDeliveryCancelService.toAlvo(linha);
    }

    /**
     * A entrega, a caixa e o equipamento — se quem pediu puder cancelar.
     *
     * A consulta e a condicao juntas, como no Delphi: administrador ativo
     * (`FLUSERADM = 1`, os dois `STUSUARIO = 0`) vinculado ao modulocker onde a
     * entrega esta. Sem linha, o pedido e recusado sem distinguir "nao e
     * administrador" de "entrega nao existe".
     */
    private async target(
        idTransacao: number,
        idUsuario: number,
    ): Promise<Alvo> {

        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 ${AppBffDeliveryCancelService.COLUNAS}
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( G.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( M.IDMODULE = UL.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDMCM = M.IDMCM AND L.IDTRANSACAO = @0 )
                JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                ${AppBffDeliveryCancelService.JUNCOES_DO_AVISO}
            WHERE U.IDUSUARIO = @1
              AND ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
              AND ISNULL(GU.FLUSERADM, 0) = 1
        `, [idTransacao, idUsuario]) ?? [];

        if (!linha) {
            throw new CancelNotAllowedError(
                'Verifique se o usuario e administrador ou se a transacao existe.',
            );
        }

        return AppBffDeliveryCancelService.toAlvo(linha);
    }

    /** O que as duas consultas do alvo devolvem. */
    private static readonly COLUNAS = `
        MCM.SNMCM, B.TAG, B.IDBOX, MCM.DSMCM, D.TOKEN,
        T.STTRANSACAO, T.FLGNOTIF, D.NMUSUARIO, D.TELEFONE, D.NOTIFYWPP,
        A.DSINSTALL, F.GMT, MP.VALOR AS BLOCKWHATSAPP, T.UUIDTRANSACAO
    `;

    /**
     * O destinatario, o fuso e o `BLOCK WHATSAPP`, como no
     * `SQLTRANSACTIONCREDENTIAL` do Delphi. Tudo `LEFT`: cadastro incompleto
     * tira o WhatsApp, mas nao o cancelamento.
     */
    private static readonly JUNCOES_DO_AVISO = `
        LEFT JOIN MLUSUARIO D WITH(NOLOCK) ON ( D.IDUSUARIO = T.IDUSUARIODEST )
        LEFT JOIN MLINSTALL A WITH(NOLOCK) ON ( A.IDINSTALL = MCM.IDINSTALL )
        LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = MCM.IDENDERECO )
        LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
        LEFT JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
        LEFT JOIN MLMCMPARAMETER MP WITH(NOLOCK) ON ( MP.IDMCM = MCM.IDMCM AND MP.CHAVE = 'BLOCK WHATSAPP' )
    `;

    private static toAlvo(linha: Record<string, unknown>): Alvo {

        return {
            serial: String(linha.SNMCM ?? ''),
            box: Number(linha.TAG ?? 0),
            /** O `box` do push e o `IDBOX`, e nao a `TAG`: e o numero que o morador ve. */
            idBox: String(linha.IDBOX ?? ''),
            locker: String(linha.DSMCM ?? ''),
            token: String(linha.TOKEN ?? ''),
            status: Number(linha.STTRANSACAO ?? 0),
            nome: String(linha.NMUSUARIO ?? ''),
            telefone: String(linha.TELEFONE ?? ''),
            local: `${linha.DSINSTALL ?? ''} : ${linha.DSMCM ?? ''}`,
            avisaPorWhatsApp: Number(linha.NOTIFYWPP ?? 0) === 1
                && Number(linha.FLGNOTIF ?? 0) === 1
                && Number(linha.BLOCKWHATSAPP ?? 0) !== 1,
            gmt: Number(linha.GMT ?? 0),
            uuidTransacao: String(linha.UUIDTRANSACAO ?? '').toLowerCase(),
        };
    }

    /**
     * O aviso ao morador, pelo ews003.
     *
     * **Sai depois da gravacao, e falha dele nao desfaz o cancelamento**: a
     * caixa ja abriu e a entrega ja esta abortada. Morador sem token de push
     * simplesmente nao tem como ser avisado — o Delphi tambem so envia quando
     * acha o cadastro.
     */
    private async avisa(idTransacao: number, alvo: Alvo): Promise<void> {

        if (!alvo.token) return;

        try {

            await this.fcm.sendCancelDelivery({
                application: AppBffDeliveryCancelService.APLICACAO,
                token: alvo.token,
                correlationId: String(idTransacao),
                /** O app acha a credencial guardada pelo `IDTRANSACAO`, como no Delphi. */
                credentialId: idTransacao,
                box: alvo.idBox,
                canceledAt: AppBffDeliveryCancelService.agora(),
                locker: alvo.locker,
            });

        } catch (error) {

            this.logger.warn(
                `Entrega ${idTransacao} cancelada, mas o aviso ao morador nao saiu -> ${
                    error instanceof Error ? error.message : error
                }`,
            );
        }
    }

    /**
     * O WhatsApp de cancelamento, pelo ews003 (`DELIVERY_CANCELED`).
     *
     * Como o push: depois da gravacao, e falha dele nao desfaz o cancelamento.
     * Data e hora sao as do condominio (`DHFIM` mais o `GMT`), como no Delphi.
     */
    private async avisaPorWhatsApp(idTransacao: number, alvo: Alvo): Promise<void> {

        if (!alvo.avisaPorWhatsApp || !alvo.telefone) return;

        if (AppBffDeliveryCancelService.PENDENTES.includes(alvo.status)) return;

        const local = new Date(Date.now() + alvo.gmt * 3_600_000);
        const dois = (n: number) => String(n).padStart(2, '0');

        try {

            const criada = await this.wpp.sendCondoDeliveryCanceled({
                to: alvo.telefone,
                name: alvo.nome,
                location: alvo.local,
                box: String(alvo.box),
                date: `${dois(local.getUTCDate())}/${dois(local.getUTCMonth() + 1)}/${local.getUTCFullYear()}`,
                time: `${dois(local.getUTCHours())}:${dois(local.getUTCMinutes())}`,
                ...(alvo.uuidTransacao && { transactionId: alvo.uuidTransacao }),
            });

            /** O ews003 responde `false` quando recusa a mensagem, sem erro no barramento. */
            if (!criada) {
                this.logger.warn(`Entrega ${idTransacao} cancelada, mas o ews003 recusou o WhatsApp ao morador`);
            }

        } catch (error) {

            this.logger.warn(
                `Entrega ${idTransacao} cancelada, mas o WhatsApp ao morador nao saiu -> ${
                    error instanceof Error ? error.message : error
                }`,
            );
        }
    }

    /** `DD/MM/YYYY HH:mm`, como a mensagem do Delphi mostra. */
    private static agora(): string {

        const d = new Date();
        const dois = (n: number) => String(n).padStart(2, '0');

        return `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} `
             + `${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
    }

    /**
     * As tres escritas do cancelamento, depois do aceite do equipamento.
     *
     * O Delphi as faz soltas; aqui elas andam juntas porque o estado parcial e
     * visivel: locacao fechada com a transacao ainda em aberto poe a caixa como
     * livre e a entrega como viva ao mesmo tempo.
     *
     * `STTRANSACAO <> 5` e do original: entrega ja retirada nao vira cancelada.
     */
    private async settle(idTransacao: number): Promise<void> {

        const runner = this.dataSource.createQueryRunner();

        await runner.connect();
        await runner.startTransaction();

        try {

            await runner.query(
                `UPDATE MLLOCACAO SET DHFIM = GETUTCDATE() WHERE IDTRANSACAO = @0`,
                [idTransacao],
            );

            await runner.query(`
                UPDATE MLTRANSACAO
                SET STTRANSACAO = @1, DHTRANSACAO = GETUTCDATE()
                WHERE IDTRANSACAO = @0 AND STTRANSACAO <> @2
            `, [
                idTransacao,
                AppBffDeliveryCancelService.OPERACAO_CANCELADA_BACKOFFICE,
                AppBffDeliveryCancelService.RETIRADA,
            ]);

            await runner.query(`
                INSERT INTO MLLOGTRANSACAO ( IDSTTRANSACAO, IDTRANSACAO, DHLOGTRANSACAO, OBS )
                VALUES ( @1, @0, GETUTCDATE(), @2 )
            `, [
                idTransacao,
                AppBffDeliveryCancelService.OPERACAO_CANCELADA_BACKOFFICE,
                AppBffDeliveryCancelService.OBSERVACAO_CANCELADA_BACKOFFICE,
            ]);

            await runner.commitTransaction();

        } catch (error) {

            await runner.rollbackTransaction();
            throw error;

        } finally {

            await runner.release();
        }
    }
}
