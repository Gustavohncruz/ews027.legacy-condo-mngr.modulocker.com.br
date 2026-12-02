import { Module } from "@nestjs/common";
import { AppBffServiceModule } from "../app-bff/app-bff.module";
import { CondoAdminUserQueryService } from "./condo-admin-user-query.service";
import { CondoAdminUserCommandService } from "./condo-admin-user-command.service";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
import { CondoAdminModulockerUsersSendService } from "./condo-admin-modulocker-users-send.service";
import { CondoAdminBusinessModelService } from "./condo-admin-business-model.service";
import { CondoAdminCondoService } from "./condo-admin-condo.service";
import { CondoAdminUserAccessService } from "./condo-admin-user-access.service";
import { CondoAdminLegacyUserService } from "./condo-admin-legacy-user.service";
import { ModulockerSyncWatchService } from "./sync-watch/modulocker-sync-watch.service";
import { ModulockerSyncWatchProvider } from "./sync-watch/modulocker-sync-watch.provider";
import { MessageBusModule } from "src/components/ec016.message.bus.modulocker.com.br/message-bus.module";
import { UserServiceModule } from "../user/user.module";
import { HttpModule } from "@nestjs/axios";

/**
 * A gestão do condomínio que ainda está no Delphi, servida ao console.
 *
 * O `AppBffServiceModule` entra pela remoção, pelo bloqueio e pela aprovação do
 * morador, que são as mesmas do app. O `MessageBusModule`, pelo aviso no
 * sininho do ews003 quando o modulocker confirma (ou não) uma operação.
 */
@Module({
    imports: [HttpModule,AppBffServiceModule, MessageBusModule, UserServiceModule],
    providers: [
        ModulockerDispatchStatusService,
        CondoAdminUserQueryService,
        CondoAdminUserCommandService,
        CondoAdminModulockerUsersSendService,
        CondoAdminBusinessModelService,
        CondoAdminCondoService,
        CondoAdminUserAccessService,
        CondoAdminLegacyUserService,
        ModulockerSyncWatchService,
        ModulockerSyncWatchProvider,
    ],
    exports: [
        ModulockerDispatchStatusService,
        CondoAdminUserQueryService,
        CondoAdminUserCommandService,
        CondoAdminModulockerUsersSendService,
        CondoAdminBusinessModelService,
        CondoAdminCondoService,
        CondoAdminUserAccessService,
        CondoAdminLegacyUserService,
        ModulockerSyncWatchService,
    ],
})
export class CondoAdminServiceModule {}
