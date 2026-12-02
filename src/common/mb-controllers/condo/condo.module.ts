import { Module } from "@nestjs/common";
import { BusCondoController } from "./condo.controller";

@Module({
    imports:[
        
    ],
    controllers:[
        BusCondoController,
    ]
})
export class BusCondoControllerModule {}