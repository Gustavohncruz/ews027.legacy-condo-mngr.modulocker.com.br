import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { IntegratorServiceModule } from "src/common/services/delphi/integrator/integrator.module";
import { BusIntegratorController } from "./bus-integrator.controller";

@Module({
    imports: [
        IntegratorServiceModule,
    ],    
    controllers: [
        BusIntegratorController
    ]
})
export class BusIntegratorModule {}
