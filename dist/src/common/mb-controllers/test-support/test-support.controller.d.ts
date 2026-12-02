import { TestSupportCodeStore } from "src/common/services/test-support/test-support-code.store";
import { TestSupportRecipientService } from "src/common/services/test-support/test-support-recipient.service";
import { TestSupportService } from "src/common/services/test-support/test-support.service";
import { MessageBusResponse } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { Dev027DeliveryCreateRequest, Dev027DeliveryPickupRequest, Dev027MakeManagerRequest, Dev027ModulockerRequest, Dev027RecipientCreateRequest, DevActivationCodeRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";
export declare class BusTestSupportController {
    private readonly service;
    private readonly codes;
    private readonly recipients;
    constructor(service: TestSupportService, codes: TestSupportCodeStore, recipients: TestSupportRecipientService);
    activationCode(request: DevActivationCodeRequest): Promise<MessageBusResponse>;
    modulocker(request: Dev027ModulockerRequest): Promise<MessageBusResponse>;
    makeManager(request: Dev027MakeManagerRequest): Promise<MessageBusResponse>;
    createDelivery(request: Dev027DeliveryCreateRequest): Promise<MessageBusResponse>;
    pickupDelivery(request: Dev027DeliveryPickupRequest): Promise<MessageBusResponse>;
    recipientCreate(request: Dev027RecipientCreateRequest): Promise<MessageBusResponse>;
    private answer;
}
