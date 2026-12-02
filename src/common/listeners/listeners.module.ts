import { LegacyModulockerListenerModule } from "./legacy-modulocker/legacy-modulocker.module";
import { Module } from "@nestjs/common";

@Module({
    imports:[
        LegacyModulockerListenerModule,
    ],    
})
export class ListenerModule {}