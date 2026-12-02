"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffServiceModule = void 0;
const common_1 = require("@nestjs/common");
const app_bff_user_service_1 = require("./app-bff-user.service");
const app_bff_delivery_service_1 = require("./app-bff-delivery.service");
const app_bff_alert_service_1 = require("./app-bff-alert.service");
const app_bff_recipient_service_1 = require("./app-bff-recipient.service");
const app_bff_qrcode_service_1 = require("./app-bff-qrcode.service");
const app_bff_activation_service_1 = require("./app-bff-activation.service");
const app_bff_login_service_1 = require("./app-bff-login.service");
const app_bff_user_save_service_1 = require("./app-bff-user-save.service");
const app_bff_user_phone_service_1 = require("./app-bff-user-phone.service");
const app_bff_complement_service_1 = require("./app-bff-complement.service");
const app_bff_status_service_1 = require("./app-bff-status.service");
const app_bff_delivery_status_service_1 = require("./app-bff-delivery-status.service");
const app_bff_site_delivery_service_1 = require("./app-bff-site-delivery.service");
const app_bff_delivery_renew_service_1 = require("./app-bff-delivery-renew.service");
const app_bff_delivery_cancel_service_1 = require("./app-bff-delivery-cancel.service");
const app_bff_admin_ticket_service_1 = require("./app-bff-admin-ticket.service");
const app_bff_empty_boxes_service_1 = require("./app-bff-empty-boxes.service");
const app_bff_door_resolve_service_1 = require("./app-bff-door-resolve.service");
const app_bff_app_permission_service_1 = require("./app-bff-app-permission.service");
const app_bff_user_remove_service_1 = require("./app-bff-user-remove.service");
const app_bff_manager_ticket_service_1 = require("./app-bff-manager-ticket.service");
const app_bff_wpp_notification_service_1 = require("./app-bff-wpp-notification.service");
const app_bff_user_block_service_1 = require("./app-bff-user-block.service");
const app_bff_pending_service_1 = require("./app-bff-pending.service");
const app_bff_pending_quantity_service_1 = require("./app-bff-pending-quantity.service");
const app_bff_manager_password_service_1 = require("./app-bff-manager-password.service");
const app_bff_manager_access_service_1 = require("./app-bff-manager-access.service");
const app_bff_notification_service_1 = require("./app-bff-notification.service");
const app_bff_app_version_service_1 = require("./app-bff-app-version.service");
const cahta_ticket_module_1 = require("../../cahta-ticket/cahta-ticket.module");
const message_bus_module_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/message-bus.module");
const user_module_1 = require("../user/user.module");
const test_support_module_1 = require("../../test-support/test-support.module");
let AppBffServiceModule = class AppBffServiceModule {
};
exports.AppBffServiceModule = AppBffServiceModule;
exports.AppBffServiceModule = AppBffServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [message_bus_module_1.MessageBusModule, cahta_ticket_module_1.CahtaTicketServiceMod, user_module_1.UserServiceModule, test_support_module_1.TestSupportServiceModule],
        providers: [
            app_bff_user_service_1.AppBffUserService,
            app_bff_delivery_service_1.AppBffDeliveryService,
            app_bff_alert_service_1.AppBffAlertService,
            app_bff_recipient_service_1.AppBffRecipientService,
            app_bff_qrcode_service_1.AppBffQrCodeService,
            app_bff_activation_service_1.AppBffActivationService,
            app_bff_login_service_1.AppBffLoginService,
            app_bff_user_save_service_1.AppBffUserSaveService,
            app_bff_user_phone_service_1.AppBffUserPhoneService,
            app_bff_complement_service_1.AppBffComplementService,
            app_bff_status_service_1.AppBffStatusService,
            app_bff_delivery_status_service_1.AppBffDeliveryStatusService,
            app_bff_site_delivery_service_1.AppBffSiteDeliveryService,
            app_bff_delivery_renew_service_1.AppBffDeliveryRenewService,
            app_bff_delivery_cancel_service_1.AppBffDeliveryCancelService,
            app_bff_admin_ticket_service_1.AppBffAdminTicketService,
            app_bff_empty_boxes_service_1.AppBffEmptyBoxesService,
            app_bff_door_resolve_service_1.AppBffDoorResolveService,
            app_bff_app_permission_service_1.AppBffAppPermissionService,
            app_bff_user_remove_service_1.AppBffUserRemoveService,
            app_bff_manager_ticket_service_1.AppBffManagerTicketService,
            app_bff_wpp_notification_service_1.AppBffWppNotificationService,
            app_bff_user_block_service_1.AppBffUserBlockService,
            app_bff_pending_service_1.AppBffPendingService,
            app_bff_pending_quantity_service_1.AppBffPendingQuantityService,
            app_bff_manager_password_service_1.AppBffManagerPasswordService,
            app_bff_manager_access_service_1.AppBffManagerAccessService,
            app_bff_notification_service_1.AppBffNotificationService,
            app_bff_app_version_service_1.AppBffAppVersionService,
        ],
        exports: [
            app_bff_user_service_1.AppBffUserService,
            app_bff_delivery_service_1.AppBffDeliveryService,
            app_bff_alert_service_1.AppBffAlertService,
            app_bff_recipient_service_1.AppBffRecipientService,
            app_bff_qrcode_service_1.AppBffQrCodeService,
            app_bff_activation_service_1.AppBffActivationService,
            app_bff_login_service_1.AppBffLoginService,
            app_bff_user_save_service_1.AppBffUserSaveService,
            app_bff_user_phone_service_1.AppBffUserPhoneService,
            app_bff_complement_service_1.AppBffComplementService,
            app_bff_status_service_1.AppBffStatusService,
            app_bff_delivery_status_service_1.AppBffDeliveryStatusService,
            app_bff_site_delivery_service_1.AppBffSiteDeliveryService,
            app_bff_delivery_renew_service_1.AppBffDeliveryRenewService,
            app_bff_delivery_cancel_service_1.AppBffDeliveryCancelService,
            app_bff_admin_ticket_service_1.AppBffAdminTicketService,
            app_bff_empty_boxes_service_1.AppBffEmptyBoxesService,
            app_bff_door_resolve_service_1.AppBffDoorResolveService,
            app_bff_app_permission_service_1.AppBffAppPermissionService,
            app_bff_user_remove_service_1.AppBffUserRemoveService,
            app_bff_manager_ticket_service_1.AppBffManagerTicketService,
            app_bff_wpp_notification_service_1.AppBffWppNotificationService,
            app_bff_user_block_service_1.AppBffUserBlockService,
            app_bff_pending_service_1.AppBffPendingService,
            app_bff_pending_quantity_service_1.AppBffPendingQuantityService,
            app_bff_manager_password_service_1.AppBffManagerPasswordService,
            app_bff_manager_access_service_1.AppBffManagerAccessService,
            app_bff_notification_service_1.AppBffNotificationService,
            app_bff_app_version_service_1.AppBffAppVersionService,
        ],
    })
], AppBffServiceModule);
//# sourceMappingURL=app-bff.module.js.map