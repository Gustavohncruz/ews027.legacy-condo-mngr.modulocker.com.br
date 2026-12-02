import { Module } from "@nestjs/common";
import { BusModulockerController } from "./modulocker.controller";
import { ModulockerServiceModule } from "src/common/services/delphi/modulocker/modulocker.module";

@Module({
    imports:[
        ModulockerServiceModule,
    ],
    controllers:[
        BusModulockerController
    ]
})
export class BusModulockerControllerModule {}