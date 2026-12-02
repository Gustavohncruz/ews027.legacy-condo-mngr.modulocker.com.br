import { Module } from "@nestjs/common";
import { LegacyInspectionServiceModule } from "src/common/services/delphi/legacy-inspection/legacy-inspection.module";
import { LegacyInspectionController } from "./legacy-inspection.controller";

@Module({
    imports: [LegacyInspectionServiceModule],
    controllers: [LegacyInspectionController],
})
export class LegacyInspectionControllerModule {}
