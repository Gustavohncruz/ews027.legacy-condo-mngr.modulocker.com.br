import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { LegacyQueueCmd } from "src/common/constants/legacy-queue-cmd.constants";
import {
    AppBffDeliveryRenewRequest,
    AppBffDeliveryRenewResult,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/** A entrega nao existe. */
export class DeliveryNotFoundError extends Error {}

/** A entrega existe, mas o estado dela nao admite renovacao. */
export class DeliveryNotRenewableError extends Error {}

/**
 * A renovacao do prazo de uma entrega, na base legada.
 *
 * Reproduz o `TRenewTransaction.Renew` do Delphi
 * (`Model/Model.Transaction.pas`), que serve o `PUT
 * /api_mobile/transaction/renew`.
 *
 * **A renovacao nao acontece aqui.** O que esta operacao faz e enfileirar o
 * comando em `MLQUEUECMD` e marcar a entrega como "renovacao pedida"
 * (`STTRANSACAO = 14`); quem efetiva, falando com o equipamento, e o servico de
 * fila do Delphi, que consome essa tabela.
 *
 * **A validade nova, porem, sai aqui.** O Delphi nao le do banco o prazo que a
 * fila vai gravar: ele calcula `agora + CAHTAVALIDITYMIN` do modulocker,
 * arredonda para a meia hora e devolve na hora. A tela do sindico mostra esse
 * valor enquanto o comando caminha na fila.
 */
@Injectable()
export class AppBffDeliveryRenewService {

    private readonly logger = new Logger(AppBffDeliveryRenewService.name);

    /** O host que o Delphi grava: a fila roda na propria maquina do legado. */
    private static readonly QUEUE_HOST = 'http://127.0.0.1';

    /** Estados em que a entrega ja acabou, ou nunca chegou a comecar. */
    private static readonly CLOSED_STATES = [5, 6, 7, 9, 10, 12, 15, 16];

    /** Renovacao pedida: a entrega ja tem um comando na fila. */
    private static readonly RENEW_REQUESTED = 14;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async renew(request: AppBffDeliveryRenewRequest): Promise<AppBffDeliveryRenewResult> {

        return this.execute(
            Number(request?.deliveryId),
            String(request?.notes ?? ''),
            (deliveryId) => this.queued(deliveryId),
        );
    }

    /**
     * A renovacao pedida pelo console da plataforma.
     *
     * **A diferenca esta em qual comando da fila conta, e so nisso.** Quando a
     * fila falha, o Delphi devolve a entrega ao estado anterior, e o proximo
     * pedido enfileira outro — a entrega junta um comando por pedido. Aqui vale
     * o **mais recente**: rearmar um antigo que falhou mandaria a renovacao duas
     * vezes ao equipamento. O caminho do app segue lendo a fila como sempre leu.
     *
     * Como no app, ninguem pergunta quem esta pedindo: a autorizacao ja
     * aconteceu na plataforma, e quem executou fica no audit log.
     */
    async renewFromPlatform(idTransacao: number, notes: string): Promise<AppBffDeliveryRenewResult> {

        return this.execute(
            idTransacao,
            notes,
            (deliveryId) => this.lastQueued(deliveryId),
        );
    }

    /**
     * A renovacao em si, depois de decidido qual comando da fila conta.
     */
    private async execute(
        deliveryId: number,
        notes: string,
        findQueued: (deliveryId: number) => Promise<Record<string, unknown> | undefined>,
    ): Promise<AppBffDeliveryRenewResult> {

        const [delivery] = await this.dataSource.query(`
            SELECT T.IDTRANSACAO, T.STTRANSACAO, T.IDUSUARIODEST, L.IDMCM, L.DHFIM,
                   MCM.CAHTAVALIDITYMIN
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
            WHERE T.IDTRANSACAO = @0
        `, [deliveryId]) ?? [];

        if (!delivery) throw new DeliveryNotFoundError('Transacao nao localizada');

        /**
         * Locacao encerrada e entrega orfa: a caixa ja voltou para o predio e
         * pode ter outra encomenda dentro. Renovar reabriria uma entrega
         * apontando para locacao fechada.
         *
         * O `CLOSED_STATES` nao pega isso porque olha so o estado, e
         * `AGUARDANDO_RETIRADA` com `DHFIM` preenchido passa por ele — foi o
         * que deixou a transacao 2508766 renovavel um mes depois de fechada.
         */
        if (delivery.DHFIM)
            throw new DeliveryNotRenewableError(
                'Transacao nao pode ser renovada no status atual.',
            );

        const state = Number(delivery.STTRANSACAO ?? -1);

        if (AppBffDeliveryRenewService.CLOSED_STATES.includes(state))
            throw new DeliveryNotRenewableError(
                'Transacao nao pode ser renovada no status atual.',
            );

        const answer: AppBffDeliveryRenewResult = {
            deliveryId: String(deliveryId),
            notes,
            expiresAt: AppBffDeliveryRenewService.expiresAt(
                Number(delivery.CAHTAVALIDITYMIN ?? 0),
            ),
        };

        /**
         * Pedir de novo o que ja esta na fila nao enfileira duas vezes.
         *
         * Se o comando anterior falhou, ele volta para a fila zerado; se ainda
         * espera a vez, o segundo toque do sindico na tela nao muda nada. E o
         * que evita a entrega acumular comando a cada toque.
         */
        if (state === AppBffDeliveryRenewService.RENEW_REQUESTED) {

            const queued = await findQueued(deliveryId);

            if (queued) {

                if (Number(queued.STCMD) === LegacyQueueCmd.FAILED)
                    await this.dataSource.query(`
                        UPDATE MLQUEUECMD SET STCMD = 0, ATTEMPTS = 0 WHERE IDQUEUECMD = @0
                    `, [Number(queued.IDQUEUECMD)]);

                return answer;
            }
        }

        await this.enqueue(deliveryId, notes, delivery);

        return answer;
    }

    /** O comando da entrega na fila, como o app sempre leu. */
    private async queued(deliveryId: number): Promise<Record<string, unknown> | undefined> {

        const [queued] = await this.dataSource.query(`
            SELECT Q.IDQUEUECMD, ISNULL(Q.STCMD, 0) STCMD
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
        `, [deliveryId, LegacyQueueCmd.RENEW_URL]) ?? [];

        return queued;
    }

    /** O comando mais recente da entrega na fila. Ver {@link renewFromPlatform}. */
    private async lastQueued(deliveryId: number): Promise<Record<string, unknown> | undefined> {

        const [queued] = await this.dataSource.query(`
            SELECT TOP 1 Q.IDQUEUECMD, ISNULL(Q.STCMD, 0) STCMD
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
            ORDER BY Q.IDQUEUECMD DESC
        `, [deliveryId, LegacyQueueCmd.RENEW_URL]) ?? [];

        return queued;
    }

    /**
     * Enfileirar e marcar andam juntos.
     *
     * O Delphi faz as duas escritas soltas, e a entrega que enfileira sem marcar
     * fica com o comando na fila e o estado antigo na tela — o sindico toca de
     * novo e enfileira outro. A transacao fecha esse buraco sem mudar o que cada
     * escrita faz.
     */
    private async enqueue(
        deliveryId: number,
        notes: string,
        delivery: Record<string, unknown>,
    ): Promise<void> {

        const body = JSON.stringify({ IDTRANSACAO: deliveryId, OBS: notes });

        await this.dataSource.transaction(async (manager) => {

            await manager.query(`
                INSERT INTO MLQUEUECMD
                    (HOST, URL, IDMCM, BODY, PRIORITY, ATTEMPTS, DTCMD, IDTRANSACAO, IDUSUARIO)
                VALUES (@0, @1, @2, @3, 1, 0, GETUTCDATE(), @4, @5)
            `, [
                AppBffDeliveryRenewService.QUEUE_HOST,
                LegacyQueueCmd.RENEW_URL,
                Number(delivery.IDMCM ?? 0),
                body,
                deliveryId,
                Number(delivery.IDUSUARIODEST ?? 0),
            ]);

            /** O recorte da locacao viva vale tambem aqui: a marca nao sai sozinha. */
            await manager.query(`
                UPDATE T SET T.STTRANSACAO = @0
                FROM MLTRANSACAO T
                    JOIN MLLOCACAO L ON ( L.IDTRANSACAO = T.IDTRANSACAO AND L.DHFIM IS NULL )
                WHERE T.IDTRANSACAO = @1 AND T.STTRANSACAO IN (0, 4)
            `, [AppBffDeliveryRenewService.RENEW_REQUESTED, deliveryId]);
        });

        this.logger.log(`Renovacao enfileirada para a entrega ${deliveryId}`);
    }

    /**
     * O prazo novo, na conta do `RoundData` do Delphi (`utils/Funcoes_64.pas`):
     * minuto acima de 30 sobe a hora e zera o minuto, entre 1 e 29 vai para 30,
     * e segundo e milissegundo sempre zeram. Meia-noite estourada volta para
     * `23:59:59`.
     *
     * O relogio e UTC dos dois lados — o Delphi usa `RetornaHoraGMT` e rende o
     * texto com `Z`.
     */
    private static expiresAt(validityMinutes: number): string {

        const expires = new Date();

        expires.setUTCMinutes(expires.getUTCMinutes() + validityMinutes);

        const minuto = expires.getUTCMinutes();

        if (minuto > 30) expires.setUTCHours(expires.getUTCHours() + 1, 0, 0, 0);
        else if (minuto > 0) expires.setUTCMinutes(30, 0, 0);
        else expires.setUTCMinutes(0, 0, 0);

        return expires.toISOString();
    }
}
