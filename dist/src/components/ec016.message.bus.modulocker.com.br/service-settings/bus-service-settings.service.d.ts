import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { ServiceSettingsPutRequestInterface } from "src/components/ec010.types.modulocker.com.br/service-settings/service-settings.interface";
export declare class BusServiceSettingsService {
    private readonly logger;
    private readonly clients;
    constructor(ews003: ClientProxy);
    list(): string[];
    get(serviceId: string): Promise<MessageBusResponse>;
    put(serviceId: string, request: ServiceSettingsPutRequestInterface): Promise<MessageBusResponse>;
    private call;
}
