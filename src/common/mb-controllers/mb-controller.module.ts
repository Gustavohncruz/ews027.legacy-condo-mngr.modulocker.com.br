import { Global, Module } from "@nestjs/common";
import { BusCondoControllerModule } from "./condo/condo.module";
import { BusModulockerControllerModule } from "./modulocker/modulocker.module";
import { BusComplementDefaultControllerModule } from "./complementDefault/complementDefault.module";
import { BusUserControllerModule } from "./user/user.module";
import { BusModuleControllerModule } from "./module/module.module";
import { BusTransactionControllerModule } from "./transaction/transaction.module";
import { BusLegacyImportControllerModule } from "./legacy-import/legacy-import.module";
import { BusAppBffControllerModule } from "./app-bff/app-bff.module";
import { BusIntegratorModule } from "./integrator/bus-integrator.module";
import { BusTestSupportControllerModule } from "./test-support/test-support.module";

@Global()
@Module({
    imports:[
        BusCondoControllerModule,
        BusModulockerControllerModule,
        BusModuleControllerModule,
        BusUserControllerModule,
        BusComplementDefaultControllerModule,
        BusTransactionControllerModule,
        BusLegacyImportControllerModule,
        BusAppBffControllerModule,
        BusIntegratorModule,
        // So' em dev: a flag existe apenas nos values de dev do chart.
        ...(process.env.TEST_SUPPORT_ENABLED === 'true' ? [BusTestSupportControllerModule] : []),
    ]
})
export class MessageBusCtrlModule {}