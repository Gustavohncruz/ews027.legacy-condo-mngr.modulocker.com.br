import { Module } from "@nestjs/common";
import { ComplementServiceModule } from "src/common/services/delphi/complement/complement.module";
import { ComplementController } from "./complement-controller.controller";

@Module({
    imports:[
        ComplementServiceModule
    ],
    controllers:[
        ComplementController
    ]
})
export class ComplementControllerModule {}