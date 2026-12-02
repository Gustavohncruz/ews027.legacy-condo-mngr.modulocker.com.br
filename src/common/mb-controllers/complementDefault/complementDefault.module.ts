import { Module } from "@nestjs/common";
import { ComplementDefaultServiceModule } from "src/common/services/delphi/complementDefault/complementDefault.module";
import { BusComplementDefaultController } from "./complementDefault.controller";

@Module({
    imports:[
        ComplementDefaultServiceModule,
    ],
    controllers:[
        BusComplementDefaultController
    ]
})
export class BusComplementDefaultControllerModule {}