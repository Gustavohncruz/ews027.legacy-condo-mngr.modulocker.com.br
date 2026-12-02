import { Module } from "@nestjs/common";
import { LegacyImportReaderModule } from "src/common/services/legacy-import/legacy-import-reader.module";
import { LegacyAppOnlyService } from "src/common/services/legacy-import/legacy-app-only.service";
import { BusLegacyImportController } from "./legacy-import.controller";

@Module({
    imports: [
        LegacyImportReaderModule,
    ],
    controllers: [
        BusLegacyImportController,
    ],
    providers: [
        LegacyAppOnlyService,
    ],
})
export class BusLegacyImportControllerModule {}
