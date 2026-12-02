import { Module } from "@nestjs/common";
import { AppBffServiceModule } from "../app-bff/app-bff.module";
import { LegacyInspectionService } from "./legacy-inspection.service";

/** A abertura de box vazio para inspeção, servida ao console. */
@Module({
    imports: [AppBffServiceModule],
    providers: [LegacyInspectionService],
    exports: [LegacyInspectionService],
})
export class LegacyInspectionServiceModule {}
