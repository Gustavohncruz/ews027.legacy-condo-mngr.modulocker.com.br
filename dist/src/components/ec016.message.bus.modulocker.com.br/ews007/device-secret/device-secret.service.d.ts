import { ClientProxy } from "@nestjs/microservices";
import { IDeviceSecretCreate } from "src/components/ec010.types.modulocker.com.br/ews-007/device-secret/device-secret-create.interface";
import { IDeviceSecrets } from "src/components/ec010.types.modulocker.com.br/ews-007/device-secret/device-secrets.interface";
export declare class BusDeviceSecretService {
    private readonly client;
    constructor(client: ClientProxy);
    create(data: IDeviceSecretCreate): Promise<IDeviceSecrets>;
    sync(data: IDeviceSecretCreate): Promise<IDeviceSecrets>;
}
