import { Module } from "@nestjs/common";
import { ModulockerService } from "./modulocker.service";


@Module({
    providers:[
        ModulockerService
    ],
    exports:[
        ModulockerService
    ]
})
export class ModulockerServiceModule {}