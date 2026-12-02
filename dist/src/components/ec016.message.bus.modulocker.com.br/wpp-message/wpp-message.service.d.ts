import { ClientProxy } from "@nestjs/microservices";
import { WppTextMessageInterface } from "./entities/wpp-text-message.interface";
import { WppSSReservationReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-reservation-request.interface";
import { WppCondoAdminReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-condo-admin-invite-request.interface";
import { WppSSOpenDoorReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-open-door-request.interface";
import { WppSSCollectedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-collected-request.interface";
import { WppDeliveryAvailableReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-available-request.interface";
import { WppPswRecoveryRequestInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-psw-recovery-request.interface";
import { WppDevTechnicianQrcodeReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/device/wpp-dev-technician-qrcode-request.interface";
import { WppDeliveryPickupExtendedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-pickup-extended-request.interface";
import { WppMessageStatusInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/device/wpp-message-status.interface";
import { WppDeliveryAvailableResInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-available-response.interface";
import { WppMessageDetail } from "src/components/ec010.types.modulocker.com.br/whatsapp/common/wpp-message-detail.interface";
import { WppdeliveryCanceledReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-canceled-request.interface";
import { WppAdminDeliveryCollectedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-collected-request.interface";
import { WppAdminDeliveryCanceledReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-canceled-request.interface";
import { WppAdminDeliveryResInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-response.interface";
export declare class BusWppMessageService {
    private readonly client;
    constructor(client: ClientProxy);
    sendText(data: WppTextMessageInterface): Promise<boolean>;
    sendCondoAdminInvite(data: WppCondoAdminReqInterface): Promise<boolean>;
    sendSSReservationReceipt(data: WppSSReservationReqInterface): Promise<boolean>;
    sendSSOpenDoor(data: WppSSOpenDoorReqInterface): Promise<boolean>;
    sendSSCollected(data: WppSSCollectedReqInterface): Promise<boolean>;
    sendDeliveryAvailable(data: WppDeliveryAvailableReqInterface): Promise<boolean>;
    sendDeliveryAvailableWithId(data: WppDeliveryAvailableReqInterface): Promise<WppDeliveryAvailableResInterface>;
    sendPswRecovery(data: WppPswRecoveryRequestInterface): Promise<boolean>;
    sendDevTechnicianQrcode(data: WppDevTechnicianQrcodeReqInterface): Promise<{
        success: boolean;
        messageId?: string;
    }>;
    sendDeliveryPickupExtended(data: WppDeliveryPickupExtendedReqInterface): Promise<{
        success: boolean;
        messageId?: string;
    }>;
    getWppMessageDetailsBatch(messageIds: string[]): Promise<WppMessageDetail[]>;
    getDevTechnicianQrcodeStatusBatch(messageIds: string[]): Promise<WppMessageStatusInterface[]>;
    sendCondoDeliveryCanceled(data: WppdeliveryCanceledReqInterface): Promise<boolean>;
    sendCondoDeliveryCollected(data: WppdeliveryCanceledReqInterface): Promise<boolean>;
    sendAdminDeliveryCollected(data: WppAdminDeliveryCollectedReqInterface): Promise<WppAdminDeliveryResInterface>;
    sendAdminDeliveryCanceled(data: WppAdminDeliveryCanceledReqInterface): Promise<WppAdminDeliveryResInterface>;
}
