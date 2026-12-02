import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { MessageBusResponse, MessageBusResponseCode } from "../message-bus-response.interface";
import {
    Dev006DeliveryCreateRequest,
    Dev006DeliveryPickupRequest,
    Dev027DeliveryCreateRequest,
    Dev027DeliveryPickupRequest,
    Dev027MakeManagerRequest,
    Dev027ModulockerRequest,
    Dev034MakeManagerRequest,
    Dev034RecipientCreateRequest,
    Dev027RecipientCreateRequest,
    DevActivationCodeRequest,
    DevCondoRequest,
    DevDeliveryRecipientRequest,
} from "./types/test-support.interface";
import { APP_BFF_READ_TIMEOUT_MS } from "./app-bff.const";

/**
 * O apoio a teste do app, so' em dev, nos tres donos do dado.
 *
 * Ver `MessageBusServicesName.ews034_devActivationCode`: fora do dev nenhum
 * servico consome estes comandos, e a resposta e o timeout.
 */
@Injectable()
export class BusAppBffTestSupportService {

    private readonly logger = new Logger(BusAppBffTestSupportService.name);

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client034: ClientProxy,
        @Inject(MessageBusClients.busEws027Client)
        private readonly client027: ClientProxy,
        @Inject(MessageBusClients.busEws006Client)
        private readonly client006: ClientProxy,
    ) { }

    activationCode034(request: DevActivationCodeRequest): Promise<MessageBusResponse> {
        return this.ask(this.client034, MessageBusServicesName.ews034_devActivationCode, request,
            'ler o codigo de SMS no ews034');
    }

    condo034(request: DevCondoRequest): Promise<MessageBusResponse> {
        return this.ask(this.client034, MessageBusServicesName.ews034_devCondo, request,
            'ler o condominio no ews034');
    }

    makeManager034(request: Dev034MakeManagerRequest): Promise<MessageBusResponse> {
        return this.ask(this.client034, MessageBusServicesName.ews034_devMakeManager, request,
            'tornar gestor no ews034');
    }

    deliveryRecipient034(request: DevDeliveryRecipientRequest): Promise<MessageBusResponse> {
        return this.ask(this.client034, MessageBusServicesName.ews034_devDeliveryRecipient, request,
            'ler o destinatario no ews034');
    }

    recipientCreate034(request: Dev034RecipientCreateRequest): Promise<MessageBusResponse> {
        return this.ask(this.client034, MessageBusServicesName.ews034_devRecipientCreate, request,
            'cadastrar o morador sem app no ews034');
    }

    recipientCreate027(request: Dev027RecipientCreateRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devRecipientCreate, request,
            'cadastrar o morador sem app no ews027');
    }

    deliveryCreate006(request: Dev006DeliveryCreateRequest): Promise<MessageBusResponse> {
        return this.ask(this.client006, MessageBusServicesName.ews006_devDeliveryCreate, request,
            'criar a entrega no ews006');
    }

    deliveryPickup006(request: Dev006DeliveryPickupRequest): Promise<MessageBusResponse> {
        return this.ask(this.client006, MessageBusServicesName.ews006_devDeliveryPickup, request,
            'retirar a entrega no ews006');
    }

    activationCode027(request: DevActivationCodeRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devActivationCode, request,
            'ler o codigo de SMS no ews027');
    }

    modulocker027(request: Dev027ModulockerRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devModulocker, request,
            'ler o modulocker no ews027');
    }

    makeManager027(request: Dev027MakeManagerRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devMakeManager, request,
            'tornar gestor no ews027');
    }

    deliveryCreate027(request: Dev027DeliveryCreateRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devDeliveryCreate, request,
            'criar a transacao no ews027');
    }

    deliveryPickup027(request: Dev027DeliveryPickupRequest): Promise<MessageBusResponse> {
        return this.ask(this.client027, MessageBusServicesName.ews027_devDeliveryPickup, request,
            'retirar a transacao no ews027');
    }

    private async ask(
        client: ClientProxy,
        cmd: string,
        request: unknown,
        oQue: string,
    ): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                client.send({ cmd }, request).pipe(timeout(APP_BFF_READ_TIMEOUT_MS))
            );

        } catch (error) {

            const errorMsg = `Falha ao ${oQue}`;
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);

            return { code: MessageBusResponseCode.Error, message: errorMsg };
        }
    }
}
