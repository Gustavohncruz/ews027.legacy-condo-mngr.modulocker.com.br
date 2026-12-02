import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffAlert,
    AppBffAlertReadRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * Os alertas do app mobile, na base legada.
 *
 * Reproduz o `TOpenAlert.getAlert` do Delphi (`Model/Model.Transaction.pas`),
 * que serve o `GET /api_mobile/OpenAlert/{id}`.
 *
 * Duas coisas aqui nao sao o que "listar alertas" sugere, e as duas sao do
 * contrato:
 *
 * 1. **O alerta nao esta em colunas.** O que existe e `PUSHSTRING`, o payload
 *    do push que foi enviado, guardado inteiro. Titulo, corpo, caixa e
 *    modulocker saem de dentro dele — a leitura desempacota o que o envio
 *    empacotou.
 * 2. **Listar consome.** O Delphi marca `READNOTIF = 1` em tudo que devolveu,
 *    entao cada alerta chega ao app **uma vez so**. E por isso que o app fixa
 *    `isViewed` em nao lido localmente: tudo que ele recebe e novo. Sem esse
 *    consumo, a mesma lista voltaria para sempre.
 */
@Injectable()
export class AppBffAlertService {

    private readonly logger = new Logger(AppBffAlertService.name);

    /** `IDSTAPP = 2` e a marca de "app ativo" que o Delphi grava nesta leitura. */
    private static readonly APP_ACTIVE = 2;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async readAlerts(request: AppBffAlertReadRequest): Promise<AppBffAlert[]> {

        const userId = Number(request.userId);

        await this.markAppActive(userId);

        const rows = await this.dataSource.query(`
            SELECT T.IDPUSHNOTIFICATION, T.IDUSUARIO, T.PUSHGUID, T.PUSHSTRING
            FROM MLPUSHNOTIFICATION T
            WHERE T.IDUSUARIO = @0
              AND ISNULL(T.READNOTIF, 0) < 1
              AND T.ISALERT = 1
        `, [userId]);

        const alerts = (rows ?? [])
            .map((row) => this.toAlert(row))
            .filter((alert): alert is AppBffAlert => alert !== null);

        await this.markAsRead(rows ?? []);

        return alerts;
    }

    /**
     * O Delphi grava `IDSTAPP = 2` no usuario a cada leitura de alerta — e como
     * ele sabe que o app esta vivo. Sem isto, o `APPSTATUS` do usuario para de
     * ser atualizado e a tela de gestao passa a mostrar app inativo.
     *
     * Falha aqui nao derruba a leitura, como no original: o alerta importa mais
     * que a marca.
     */
    private async markAppActive(userId: number): Promise<void> {
        try {

            await this.dataSource.query(`
                UPDATE MLUSUARIO SET IDSTAPP = @1, IDUSUARIOREST = @0, IDREST = 2
                WHERE IDUSUARIO = @0 AND IDSTAPP <> @1
            `, [userId, AppBffAlertService.APP_ACTIVE]);

        } catch (error) {
            this.logger.warn(`Nao marcou o app como ativo para ${userId}: ${error}`);
        }
    }

    /**
     * Consome o que foi devolvido.
     *
     * Corre **depois** de montar a resposta, e nao dentro do laco: se a leitura
     * falhar no meio, o que nao chegou ao app continua nao lido.
     */
    private async markAsRead(rows: Record<string, unknown>[]): Promise<void> {

        if (!rows.length) return;

        const ids = rows.map((row) => Number(row.IDPUSHNOTIFICATION));

        try {

            await this.dataSource.query(`
                UPDATE MLPUSHNOTIFICATION SET READNOTIF = 1
                WHERE IDPUSHNOTIFICATION IN (${ids.map((_, i) => `@${i}`).join(', ')})
            `, ids);

        } catch (error) {
            this.logger.error(`Nao marcou alertas como lidos: ${error}`);
        }
    }

    /**
     * Desempacota o payload do push.
     *
     * O bloco util e `data`; quando ele vem sem `date`, o Delphi procura em
     * `message.data` — sao dois formatos de envio que conviveram, e os dois
     * ainda estao na base.
     *
     * Payload ilegivel vira `null` e sai da lista, em vez de derrubar a leitura
     * inteira: um push malformado nao pode esconder os outros alertas do
     * morador.
     */
    private toAlert(row: Record<string, unknown>): AppBffAlert | null {

        const payload = this.parse(row.PUSHSTRING);

        if (!payload) {
            this.logger.warn(`Alerta ${row.IDPUSHNOTIFICATION} com payload ilegivel`);
            return null;
        }

        const data = payload.data?.date ? payload.data : payload.message?.data ?? payload.data;

        if (!data) return null;

        return {
            /**
             * O identificador que viajou no push, e **nao** o da linha.
             *
             * O ack procura por `PUSHGUID` (`AppBffNotificationService`), que e
             * o mesmo `GuidCreate` gravado no payload. Publicando o
             * `IDPUSHNOTIFICATION` aqui, o app devolvia um numero onde o
             * `UPDATE` esperava um GUID — e nenhum alerta era marcado.
             */
            id: String(data.notificationId ?? row.PUSHGUID ?? ''),
            /** O numero da linha, que o app le como `IDPUSHNOTIFICATION`. */
            ref: String(row.IDPUSHNOTIFICATION ?? ''),
            kind: String(data.credentialType ?? ''),
            title: String(data.title ?? ''),
            body: String(data.body ?? ''),
            deliveryId: String(data.transactionId ?? ''),
            modulockerDescription: String(data.locker ?? ''),
            box: String(data.box ?? ''),
            /**
             * A data como o push a gravou, em ISO. O Delphi le `data.date` e
             * devolve sem tocar; derivar de outro campo e o que a fazia sair
             * vazia, porque `createdAt` e epoch em segundos.
             */
            date: String(data.date ?? ''),
            createdAt: String(data.createdAt ?? data.date ?? ''),
        };
    }

    private parse(pushString: unknown): { data?: any; message?: { data?: any } } | null {
        try {
            return pushString ? JSON.parse(String(pushString)) : null;
        } catch {
            return null;
        }
    }
}
