import { Module } from "@nestjs/common";
import { AppBffServiceModule } from "../app-bff/app-bff.module";
import { LegacyDeliveryQueryService } from "./legacy-delivery-query.service";
import { LegacyDeliveryActionsService } from "./legacy-delivery-actions.service";
import { LegacyDeliveryViewAssembler } from "./legacy-delivery-view.assembler";

/**
 * A listagem e as operacoes de encomenda do legado, servidas ao console.
 *
 * O `AppBffServiceModule` entra inteiro porque as quatro operacoes sao **as
 * mesmas** que servem o app: cancelamento, renovacao e os tickets de coleta e
 * de adicao de item ja moram la. Duplica-las aqui criaria duas verdades sobre
 * o que acontece na base do Delphi.
 */
@Module({
    imports: [AppBffServiceModule],
    providers: [
        LegacyDeliveryQueryService,
        LegacyDeliveryActionsService,
        LegacyDeliveryViewAssembler,
    ],
    exports: [
        LegacyDeliveryQueryService,
        LegacyDeliveryActionsService,
    ],
})
export class LegacyDeliveryServiceModule {}
