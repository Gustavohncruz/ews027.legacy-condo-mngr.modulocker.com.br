import { Module } from "@nestjs/common";
import { BusUserController } from "./user.controller";
import { UserServiceModule } from "src/common/services/delphi/user/user.module";

@Module({
    imports:[
        UserServiceModule,
    ],
    controllers:[
        BusUserController
    ]
})
export class BusUserControllerModule {}