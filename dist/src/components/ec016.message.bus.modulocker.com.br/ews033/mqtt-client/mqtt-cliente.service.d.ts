import { ClientProxy } from "@nestjs/microservices";
import { MqttUserCreateInterface } from "src/components/ec010.types.modulocker.com.br/ews033/mqtt-client/mqtt-user.interface";
export declare class BusMqttClientService {
    private readonly client;
    constructor(client: ClientProxy);
    createUser(data: MqttUserCreateInterface): Promise<boolean>;
}
