import { ClientProxy } from "@nestjs/microservices";
import { SSManagerInfoInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/manager/manager-info-response.interface";
export declare class BusSSManagerSerivce {
    private readonly client;
    constructor(client: ClientProxy);
    getManagerByOwner(ownerId: string): Promise<SSManagerInfoInterface[]>;
}
