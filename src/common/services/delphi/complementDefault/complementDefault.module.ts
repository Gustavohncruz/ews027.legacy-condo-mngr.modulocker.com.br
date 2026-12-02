import { Module } from "@nestjs/common";
import { ComplementDefaultService } from "./complementDefault.service";


@Module({
    providers:[
        ComplementDefaultService
    ],
    exports:[
        ComplementDefaultService
    ]
})
export class ComplementDefaultServiceModule {}