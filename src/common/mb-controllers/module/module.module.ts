import { Module } from "@nestjs/common";
import { BusModuleController } from "./module.controller";
import { ModuleServiceModule } from "src/common/services/delphi/module/module.module";

@Module({
    imports:[
        ModuleServiceModule,
    ],
    controllers:[
        BusModuleController
    ]
})
export class BusModuleControllerModule {}