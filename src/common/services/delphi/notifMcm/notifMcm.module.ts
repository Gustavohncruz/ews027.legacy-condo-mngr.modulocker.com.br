import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { NotifMcmService } from "./notifMcm.service";
import { MlNotifMcm } from "src/common/models/delphi/MlNotifMcm/MlNotifMcm.entity";


@Module({
    imports: [
        TypeOrmModule.forFeature(
            [
                MlNotifMcm,
            ],
            DatabaseConnection.Legacy,
        )
    ],
    providers: [
        NotifMcmService,
    ],
    exports: [
        NotifMcmService
    ]
})
export class NotifMcmServiceModule { }