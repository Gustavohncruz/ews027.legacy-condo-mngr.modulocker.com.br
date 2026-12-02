import { Module } from "@nestjs/common";
import { ModuleServiceModule } from "src/common/services/delphi/module/module.module";
import { ModuleController } from "./module-controller.controller";

@Module({
    imports:[
        ModuleServiceModule
    ],
    controllers:[
        ModuleController
    ]
})
export class ModuleControllerModule {}