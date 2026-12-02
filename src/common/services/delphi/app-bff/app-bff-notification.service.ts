import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffNotificationReadRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * O ack do push, na base legada.
 *
 * Reproduz o `TpushNotification.UpdatePushNotification`
 * (`Model/Model.pushNotification.pas`), que serve o
 * `PATCH /api_mobile/Notification/{id}`.
 *
 * Nao e a leitura da lista: aqui marca-se **uma** notificacao como entregue ao
 * aparelho (`DTNOTIF`). Quem consome a caixa e o `AppBffAlertService`, pelo
 * `READNOTIF`. Um alerta pode estar entregue e ainda nao lido, e vice-versa.
 *
 * A chave e o `PUSHGUID`, e nao o `IDPUSHNOTIFICATION`: e o identificador que
 * viaja no push e volta no ack.
 */
@Injectable()
export class AppBffNotificationService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Devolve se alguma linha foi marcada.
     *
     * O Delphi responde 400 quando nao marca nada, e o app engole essa resposta
     * — a chamada sai do tratamento do push e ninguem a espera. Quem decide o
     * que fazer com o `false` e o controller.
     */
    async acknowledge(request: AppBffNotificationReadRequest): Promise<boolean> {

        /**
         * O `@@ROWCOUNT` sai no proprio lote porque o retorno de um `UPDATE`
         * puro muda de forma conforme o driver. Assim a contagem e do SQL, e
         * nao de como o TypeORM embrulhou a resposta.
         */
        const rows = await this.dataSource.query(`
            UPDATE MLPUSHNOTIFICATION SET DTNOTIF = GETUTCDATE() WHERE PUSHGUID = @0;
            SELECT @@ROWCOUNT AS affected;
        `, [request.notificationId]);

        return Number(rows?.[0]?.affected ?? 0) > 0;
    }
}
