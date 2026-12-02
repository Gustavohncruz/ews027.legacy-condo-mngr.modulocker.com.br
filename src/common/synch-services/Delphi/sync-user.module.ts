import { TypeOrmModule } from "@nestjs/typeorm";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { UserServiceModule } from "src/common/services/delphi/user/user.module";
import { SyncableLegacyModel } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity";
import { SyncUserService } from "./sync-user.service";
import { Module } from "@nestjs/common";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { SyncUserUpdateService } from "./sync-user-update.service";

@Module({
    imports: [
        TypeOrmModule.forFeature([MlUsuario, SyncableLegacyModel], DatabaseConnection.Legacy),
        UserServiceModule
    ],
    providers: [
        SyncUserService,
        SyncUserUpdateService
    ],
})
export class SyncableUserModule {}
