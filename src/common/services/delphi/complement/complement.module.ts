import { Module } from "@nestjs/common";
import { ComplementService } from "./complement.service";


@Module({
    providers:[
        ComplementService
    ],
    exports:[
        ComplementService
    ]
})
export class ComplementServiceModule {}