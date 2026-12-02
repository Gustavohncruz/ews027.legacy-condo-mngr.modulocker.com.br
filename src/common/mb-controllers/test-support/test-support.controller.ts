import { Controller } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { TestSupportCodeStore } from "src/common/services/test-support/test-support-code.store";
import { TestSupportRecipientService } from "src/common/services/test-support/test-support-recipient.service";
import { TestSupportBadRequestError, TestSupportNotFoundError, TestSupportService } from "src/common/services/test-support/test-support.service";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import {
    Dev027DeliveryCreateRequest,
    Dev027DeliveryPickupRequest,
    Dev027MakeManagerRequest,
    Dev027ModulockerRequest,
    Dev027RecipientCreateRequest,
    DevActivationCodeRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";

/** Registrado so' com `TEST_SUPPORT_ENABLED=true` — ver `MessageBusCtrlModule`. */
@Controller()
export class BusTestSupportController {

    constructor(
        private readonly service: TestSupportService,
        private readonly codes: TestSupportCodeStore,
        private readonly recipients: TestSupportRecipientService,
    ) {}

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devActivationCode })
    activationCode(request: DevActivationCodeRequest): Promise<MessageBusResponse> {
        return this.answer('Codigo de SMS', async () => {
            const code = await this.codes.read(request?.phone);
            if (!code) throw new TestSupportNotFoundError('Nenhum codigo emitido para o telefone');
            return code;
        });
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devModulocker })
    modulocker(request: Dev027ModulockerRequest): Promise<MessageBusResponse> {
        return this.answer('Modulocker', () => this.service.modulocker(request));
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devMakeManager })
    makeManager(request: Dev027MakeManagerRequest): Promise<MessageBusResponse> {
        return this.answer('Gestor', () => this.service.makeManager(request));
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devDeliveryCreate })
    createDelivery(request: Dev027DeliveryCreateRequest): Promise<MessageBusResponse> {
        return this.answer('Transacao de teste', () => this.service.createDelivery(request));
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devDeliveryPickup })
    pickupDelivery(request: Dev027DeliveryPickupRequest): Promise<MessageBusResponse> {
        return this.answer('Retirada de teste', () => this.service.pickupDelivery(request));
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_devRecipientCreate })
    recipientCreate(request: Dev027RecipientCreateRequest): Promise<MessageBusResponse> {
        return this.answer('Morador sem app', () => this.recipients.create(request));
    }

    private async answer(oQue: string, run: () => Promise<unknown>): Promise<MessageBusResponse> {

        try {

            return { code: MessageBusResponseCode.Ok, message: oQue, payload: await run() };

        } catch (error) {

            return {
                code: error instanceof TestSupportNotFoundError ? MessageBusResponseCode.NotFound
                    : error instanceof TestSupportBadRequestError ? MessageBusResponseCode.BadRequest
                    : MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : `Falha: ${oQue}`,
            };
        }
    }
}
