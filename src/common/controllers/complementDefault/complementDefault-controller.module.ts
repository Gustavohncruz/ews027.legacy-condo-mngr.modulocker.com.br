import { Module } from "@nestjs/common";
import { ComplementDefaultController } from "./complementDefault-controller.controller";
import { ComplementDefaultServiceModule } from "src/common/services/delphi/complementDefault/complementDefault.module";

@Module({
    imports:[
        ComplementDefaultServiceModule
    ],
    controllers:[
        ComplementDefaultController
    ]
})
export class ComplementDefaultControllerModule {}