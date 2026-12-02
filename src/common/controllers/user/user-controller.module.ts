import { Module } from "@nestjs/common";
import { UserServiceModule } from "src/common/services/delphi/user/user.module";
import { UserController } from "./user-controller.controller";

@Module({
    imports:[
        UserServiceModule
    ],
    controllers:[
        UserController
    ]
})
export class UserControllerModule {}