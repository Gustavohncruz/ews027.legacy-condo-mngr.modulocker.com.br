import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { WppTextMessageInterface } from "./entities/wpp-text-message.interface";
import { WppSSReservationReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-reservation-request.interface";
import { WppCondoAdminReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-condo-admin-invite-request.interface";
import { WppSSOpenDoorReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-open-door-request.interface";
import { WppSSCollectedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/self-storage/wpp-collected-request.interface";
import { WppDeliveryAvailableReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-available-request.interface";
import { WppPswRecoveryRequestInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-psw-recovery-request.interface";
import { WppDevTechnicianQrcodeReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/device/wpp-dev-technician-qrcode-request.interface";
import { WppDeliveryPickupExtendedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-pickup-extended-request.interface";
import { WppMessageStatusBatchResInterface, WppMessageStatusInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/device/wpp-message-status.interface";
import { WppDeliveryAvailableResInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-available-response.interface";
import { WppMessageDetail, WppMessageDetailBatchReq, WppMessageDetailBatchRes } from "src/components/ec010.types.modulocker.com.br/whatsapp/common/wpp-message-detail.interface";
import { WppdeliveryCanceledReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-delivery-canceled-request.interface";
import { WppAdminDeliveryCollectedReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-collected-request.interface";
import { WppAdminDeliveryCanceledReqInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-canceled-request.interface";
import { WppAdminDeliveryResInterface } from "src/components/ec010.types.modulocker.com.br/whatsapp/condominiums/wpp-admin-delivery-response.interface";

@Injectable()
export class BusWppMessageService {

    constructor(
        @Inject(MessageBusClients.busWppClient)
        private readonly client: ClientProxy
    ) {}

    async sendText(data: WppTextMessageInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppMessageText },
                    data
                ).pipe(timeout(15000))
            );

            return response; 
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendCondoAdminInvite(data: WppCondoAdminReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppCondoAdminInvite },
                    data
                ).pipe(timeout(15000))
            );

            return response;
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendSSReservationReceipt(data: WppSSReservationReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppSSReservation },
                    data
                ).pipe(timeout(15000))
            );

            return response;
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendSSOpenDoor(data: WppSSOpenDoorReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppSSOpenDoor },
                    data
                ).pipe(timeout(15000))
            );

            return response;
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendSSCollected(data: WppSSCollectedReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppSSCollected },
                    data
                ).pipe(timeout(15000))
            );

            return response;
            
        } catch (error) {
            
            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendDeliveryAvailable(data: WppDeliveryAvailableReqInterface): Promise<boolean> {
        const res = await this.sendDeliveryAvailableWithId(data);
        return res.success;
    }

    async sendDeliveryAvailableWithId(data: WppDeliveryAvailableReqInterface): Promise<WppDeliveryAvailableResInterface> {

        try {

            const response: WppDeliveryAvailableResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppDeliveryAvailable },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendPswRecovery(data: WppPswRecoveryRequestInterface): Promise<boolean> {
        
        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppPswRecovery },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendDevTechnicianQrcode(data: WppDevTechnicianQrcodeReqInterface): Promise<{ success: boolean; messageId?: string }> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppDevTechnicianQrcode },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao enviar QR code do técnico';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendDeliveryPickupExtended(data: WppDeliveryPickupExtendedReqInterface): Promise<{ success: boolean; messageId?: string }> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppDeliveryPickupExtended },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao enviar QR code de retirada com extensão de prazo';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async getWppMessageDetailsBatch(messageIds: string[]): Promise<WppMessageDetail[]> {

        if (!messageIds || messageIds.length === 0)
            return [];

        try {

            const payload: WppMessageDetailBatchReq = { messageIds };
            const response: WppMessageDetailBatchRes = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppMessageDetailBatch },
                    payload
                ).pipe(timeout(15000))
            );

            return response?.items ?? [];

        } catch (error) {

            Logger.error(`Erro ao consultar detalhes de mensagens em lote -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            return [];
        }
    }

    async getDevTechnicianQrcodeStatusBatch(messageIds: string[]): Promise<WppMessageStatusInterface[]> {

        if (!messageIds || messageIds.length === 0)
            return [];

        try {

            const response: WppMessageStatusBatchResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppMessageStatusBatch },
                    { messageIds }
                ).pipe(timeout(15000))
            );

            return response?.items ?? [];

        } catch (error) {

            Logger.error(`Erro ao consultar status em lote -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            return [];
        }
    }

    async sendCondoDeliveryCanceled(data: WppdeliveryCanceledReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppDeliveryCanceled },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendCondoDeliveryCollected(data: WppdeliveryCanceledReqInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppDeliveryCollected },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendAdminDeliveryCollected(data: WppAdminDeliveryCollectedReqInterface): Promise<WppAdminDeliveryResInterface> {

        try {

            const response: WppAdminDeliveryResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppAdminDeliveryCollected },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }

    async sendAdminDeliveryCanceled(data: WppAdminDeliveryCanceledReqInterface): Promise<WppAdminDeliveryResInterface> {

        try {

            const response: WppAdminDeliveryResInterface = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.wppAdminDeliveryCanceled },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Erro ao criar mensagem no Whatsapp Service';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusWppMessageService');
            throw new Error(errorMsg);
        }
    }
}