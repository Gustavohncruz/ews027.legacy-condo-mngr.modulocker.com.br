import { ClientProxy } from "@nestjs/microservices";
import { DeviceSimEnrichRequest, DeviceSimItem } from "src/components/ec010.types.modulocker.com.br/ews008/device-sim/device-sim.interface";
export declare class BusDeviceSimService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    list(): Promise<DeviceSimItem[]>;
    enrich(request: DeviceSimEnrichRequest): Promise<number>;
}
