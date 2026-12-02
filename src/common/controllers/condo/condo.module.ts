import { Module } from "@nestjs/common";
import { CondoController } from "./condo.controller";
import { CondoLegacyServiceModule } from "src/common/services/delphi/condo/condo-legacy.module";

@Module({
    imports:[
        CondoLegacyServiceModule,
    ],
    controllers:[
        CondoController
    ]
})
export class CondoControllerModule {}