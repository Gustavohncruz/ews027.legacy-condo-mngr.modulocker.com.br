import { Module } from "@nestjs/common";
import { NotifMcmController } from "./notifmcm.controller";
import { NotifMcmServiceModule } from "src/common/services/delphi/notifMcm/notifMcm.module";

@Module({
    imports:[
        NotifMcmServiceModule
    ],
    controllers:[
        NotifMcmController
    ]
})
export class NotifMcmControllerModule {}