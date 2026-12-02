import { Module } from "@nestjs/common";
import { AppBffUserService } from "./app-bff-user.service";
import { AppBffDeliveryService } from "./app-bff-delivery.service";
import { AppBffAlertService } from "./app-bff-alert.service";
import { AppBffRecipientService } from "./app-bff-recipient.service";
import { AppBffQrCodeService } from "./app-bff-qrcode.service";
import { AppBffActivationService } from "./app-bff-activation.service";
import { AppBffLoginService } from "./app-bff-login.service";
import { AppBffUserSaveService } from "./app-bff-user-save.service";
import { AppBffUserPhoneService } from "./app-bff-user-phone.service";
import { AppBffComplementService } from "./app-bff-complement.service";
import { AppBffStatusService } from "./app-bff-status.service";
import { AppBffDeliveryStatusService } from "./app-bff-delivery-status.service";
import { AppBffSiteDeliveryService } from "./app-bff-site-delivery.service";
import { AppBffDeliveryRenewService } from "./app-bff-delivery-renew.service";
import { AppBffDeliveryCancelService } from "./app-bff-delivery-cancel.service";
import { AppBffAdminTicketService } from "./app-bff-admin-ticket.service";
import { AppBffEmptyBoxesService } from "./app-bff-empty-boxes.service";
import { AppBffDoorResolveService } from "./app-bff-door-resolve.service";
import { AppBffAppPermissionService } from "./app-bff-app-permission.service";
import { AppBffUserRemoveService } from "./app-bff-user-remove.service";
import { AppBffManagerTicketService } from "./app-bff-manager-ticket.service";
import { AppBffWppNotificationService } from "./app-bff-wpp-notification.service";
import { AppBffUserBlockService } from "./app-bff-user-block.service";
import { AppBffPendingService } from "./app-bff-pending.service";
import { AppBffPendingQuantityService } from "./app-bff-pending-quantity.service";
import { AppBffManagerPasswordService } from "./app-bff-manager-password.service";
import { AppBffManagerAccessService } from "./app-bff-manager-access.service";
import { AppBffNotificationService } from "./app-bff-notification.service";
import { AppBffAppVersionService } from "./app-bff-app-version.service";
import { CahtaTicketServiceMod } from "src/common/services/cahta-ticket/cahta-ticket.module";
import { MessageBusModule } from "src/components/ec016.message.bus.modulocker.com.br/message-bus.module";
import { UserServiceModule } from "src/common/services/delphi/user/user.module";
import { TestSupportServiceModule } from "src/common/services/test-support/test-support.module";

/**
 * As leituras que o ews044 faz para servir o app mobile.
 *
 * Nao importa `TypeOrmModule.forFeature`: as consultas sao SQL cru pelo
 * `DataSource`, como o resto do servico faz quando precisa reproduzir uma
 * consulta do Delphi junta demais para entidade.
 *
 * O `MessageBusModule` do ec016 entra aqui porque o cadastro **fala para fora**:
 * o codigo de ativacao sai pelo ews003, e nao mais pelo remetente do Delphi. E
 * a primeira chamada de saida deste servico — ate aqui ele so respondia.
 *
 * O `CahtaTicketServiceMod` entra pela credencial do sindico: o ticket CBSP que
 * o Delphi pedia a um webservice externo e montado aqui dentro.
 */
@Module({
    imports: [MessageBusModule, CahtaTicketServiceMod, UserServiceModule, TestSupportServiceModule],
    providers: [
        AppBffUserService,
        AppBffDeliveryService,
        AppBffAlertService,
        AppBffRecipientService,
        AppBffQrCodeService,
        AppBffActivationService,
        AppBffLoginService,
        AppBffUserSaveService,
        AppBffUserPhoneService,
        AppBffComplementService,
        AppBffStatusService,
        AppBffDeliveryStatusService,
        AppBffSiteDeliveryService,
        AppBffDeliveryRenewService,
        AppBffDeliveryCancelService,
        AppBffAdminTicketService,
        AppBffEmptyBoxesService,
        AppBffDoorResolveService,
        AppBffAppPermissionService,
        AppBffUserRemoveService,
        AppBffManagerTicketService,
        AppBffWppNotificationService,
        AppBffUserBlockService,
        AppBffPendingService,
        AppBffPendingQuantityService,
        AppBffManagerPasswordService,
        AppBffManagerAccessService,
        AppBffNotificationService,
        AppBffAppVersionService,
    ],
    exports: [
        AppBffUserService,
        AppBffDeliveryService,
        AppBffAlertService,
        AppBffRecipientService,
        AppBffQrCodeService,
        AppBffActivationService,
        AppBffLoginService,
        AppBffUserSaveService,
        AppBffUserPhoneService,
        AppBffComplementService,
        AppBffStatusService,
        AppBffDeliveryStatusService,
        AppBffSiteDeliveryService,
        AppBffDeliveryRenewService,
        AppBffDeliveryCancelService,
        AppBffAdminTicketService,
        AppBffEmptyBoxesService,
        AppBffDoorResolveService,
        AppBffAppPermissionService,
        AppBffUserRemoveService,
        AppBffManagerTicketService,
        AppBffWppNotificationService,
        AppBffUserBlockService,
        AppBffPendingService,
        AppBffPendingQuantityService,
        AppBffManagerPasswordService,
        AppBffManagerAccessService,
        AppBffNotificationService,
        AppBffAppVersionService,
    ],
})
export class AppBffServiceModule {}
