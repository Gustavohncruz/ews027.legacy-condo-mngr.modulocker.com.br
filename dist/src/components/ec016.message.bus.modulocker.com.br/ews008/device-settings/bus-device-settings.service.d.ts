import { ClientProxy } from "@nestjs/microservices";
import { DeviceSettingsGetRequest } from "src/components/ec010.types.modulocker.com.br/ews008/device-settings/device-settings-request.interface";
import { DeviceRequestsInterface } from "src/components/ec010.types.modulocker.com.br/ews008/device-requests/device-requests.interface";
import { DeviceFindBySerialResponse } from "src/components/ec010.types.modulocker.com.br/ews008/device-requests/device-find-by-serial.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ResolveEnrollTokenResponse } from "../enroll-token/resolve-enroll-token.interface";
import { DeviceIdentityResponse } from "./device-identity.interface";
export declare class BusDeviceSettingsService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    findByCode(request: DeviceSettingsGetRequest): Promise<any>;
    setUsed(request: DeviceSettingsGetRequest): Promise<boolean>;
    findBySerial(serialNumber: string): Promise<DeviceFindBySerialResponse>;
    getDeviceByAuth(authToken: string): Promise<DeviceIdentityResponse | undefined>;
    activate(serialNumber: string): Promise<MessageBusResponse>;
    getActivationSecret(serialNumber: string): Promise<{
        hashKey: string;
        modulockerId: string;
        serialNumber: string;
    }>;
    resolveEnrollToken(token: string): Promise<ResolveEnrollTokenResponse>;
    readModules(request: DeviceRequestsInterface): Promise<any>;
    updateSettings(request: DeviceRequestsInterface): Promise<any>;
    writeModules(request: DeviceRequestsInterface): Promise<boolean>;
}
