import { Module } from "@nestjs/common";
import { LegacyDeliveryServiceModule } from "src/common/services/delphi/legacy-delivery/legacy-delivery.module";
import { LegacyDeliveryController } from "./legacy-delivery.controller";

@Module({
    imports: [LegacyDeliveryServiceModule],
    controllers: [LegacyDeliveryController],
})
export class LegacyDeliveryControllerModule {}
