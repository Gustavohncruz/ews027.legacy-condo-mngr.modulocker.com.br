import { ClientProxy } from "@nestjs/microservices";
import { ILegacyDevicesPage, IMlLegacyDevice, IRequestLegacyDetails, IRequestLegacyDeviceById, IRequestLegacyDevices } from "./mlcondo-legacy-devices.dto";
export declare class MlCondoLegacyDevicesService {
    private readonly client;
    constructor(client: ClientProxy);
    getDevices(data: IRequestLegacyDevices): Promise<IMlLegacyDevice[]>;
    getDevicesPage(data: IRequestLegacyDevices): Promise<ILegacyDevicesPage>;
    getDeviceDetails(data: IRequestLegacyDetails): Promise<IMlLegacyDevice[]>;
    getDetailsFromDevices(devices: string[]): Promise<Map<string, IMlLegacyDevice>>;
    findDeviceById(data: IRequestLegacyDeviceById): Promise<IMlLegacyDevice>;
}
