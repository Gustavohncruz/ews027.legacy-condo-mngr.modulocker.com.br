import { ModulockerServiceModule } from "src/common/services/delphi/modulocker/modulocker.module";
import { ModulockerController } from "./modulocker-controller.controller";
import { Module } from "@nestjs/common";

@Module({
    imports:[
        ModulockerServiceModule
    ],
    controllers:[
        ModulockerController
    ]
})
export class ModulockerControllerModule {}