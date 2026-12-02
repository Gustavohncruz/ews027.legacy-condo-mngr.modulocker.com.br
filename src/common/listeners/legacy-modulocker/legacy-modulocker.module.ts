import { Module } from "@nestjs/common";
import { LegacyModulockerListenerService } from "./legacy-modulocker.listener";
import { ModulockerServiceModule } from "src/common/services/delphi/modulocker/modulocker.module";

@Module({
    imports:[
        ModulockerServiceModule
    ],
    providers:[
        LegacyModulockerListenerService
    ],    
    exports:[
        LegacyModulockerListenerService
    ]
})
export class LegacyModulockerListenerModule {}