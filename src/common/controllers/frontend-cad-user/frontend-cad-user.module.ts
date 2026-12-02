import { Module } from "@nestjs/common";

import { FrontendCadUserController } from "./frontend-cad-user.controller";

import { UserServiceModule } from "src/common/services/delphi/user/user.module";

@Module({
    imports: [
        UserServiceModule,
    ],

    controllers: [
        FrontendCadUserController,
    ],
})
export class FrontendCadUserControllerModule {}