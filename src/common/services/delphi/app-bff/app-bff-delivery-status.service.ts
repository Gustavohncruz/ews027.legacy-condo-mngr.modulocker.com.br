import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffDeliveryStatus,
    AppBffDeliveryStatusRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { AppBffStatusService } from "./app-bff-status.service";

/** A sondagem chegou sem nenhuma entrega para consultar. */
export class DeliveryStatusEmptyRequestError extends Error {}

/**
 * A sondagem de status da lista que o app ja tem em mao.
 *
 * Reproduz o `TGetStatusTransaction.getTransaction` do Delphi
 * (`Model/Model.Transaction.pas`), que serve o `PATCH
 * /api_mobile/StatusTransaction` — o app manda os identificadores que guardou e
 * recebe de volta o estado atual e o nome do destinatario.
 *
 * **Nao ha filtro por usuario**, como no legado: quem informa o identificador da
 * entrega recebe o estado dela. Quem decide se pode perguntar e o ews044.
 */
@Injectable()
export class AppBffDeliveryStatusService {

    /**
     * Teto de entregas por sondagem.
     *
     * O app manda a lista inteira que tem em cache, e ela cresce com o uso. O
     * limite existe para a consulta nao virar um `IN` sem fim; acima disso a
     * sondagem responde com o que coube, na ordem que chegou.
     */
    private static readonly MAX_IDS = 500;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly status: AppBffStatusService,
    ) { }

    async readStatus(request: AppBffDeliveryStatusRequest): Promise<AppBffDeliveryStatus[]> {

        const ids = (request?.deliveryIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0)
            .slice(0, AppBffDeliveryStatusService.MAX_IDS);

        /** Corpo vazio e recusa no Delphi, e nao lista vazia. */
        if (!ids.length)
            throw new DeliveryStatusEmptyRequestError('Nenhuma entrega informada');

        const parameters = ids.map((_, index) => `@${index}`).join(', ');

        const rows = await this.dataSource.query(`
            SELECT T.IDTRANSACAO, T.STTRANSACAO, U.NMUSUARIO
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLUSUARIO U WITH(NOLOCK) ON ( T.IDUSUARIODEST = U.IDUSUARIO )
            WHERE T.IDTRANSACAO IN (${parameters})
        `, ids);

        const appVersion = await this.status.appVersionOf(request.requesterId);

        return (rows ?? []).map((row) => ({
            id: String(row.IDTRANSACAO),
            status: this.status.translate(row.STTRANSACAO, appVersion),
            usedBy: String(row.NMUSUARIO ?? ''),
        }));
    }
}
