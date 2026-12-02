import { ClientProxy } from "@nestjs/microservices";
import { IDeliveryCreate, IDeliveryCreated, IDeliveryStepCreate, IDeliveryStepCreated } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery.interface";
export declare class BusDeliveryService {
    private readonly client;
    constructor(client: ClientProxy);
    create(serialNumber: string, delivery: IDeliveryCreate): Promise<IDeliveryCreated>;
    addStep(data: IDeliveryStepCreate): Promise<IDeliveryStepCreated>;
}
