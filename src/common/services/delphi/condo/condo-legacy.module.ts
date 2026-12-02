import { Global, Module } from "@nestjs/common";
import { CondoLegacyService } from "./condo-legacy.service";

@Global()
@Module({
    providers:[
        CondoLegacyService,
    ],
    exports:[
        CondoLegacyService,
    ]
})
export class CondoLegacyServiceModule {}