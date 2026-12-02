import { LegacyCondoFilter, LegacyCondoInfoInterface, LegacyCondoModulockerInfo } from "./types/legacy-condo.types";
import { ClientProxy } from "@nestjs/microservices";
import { ModulockerAddressInfoInterface, RequestModulockerAddressInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/request-modulocker-address.interfaces";
export declare class BusLegacyCondo {
    private readonly client;
    constructor(client: ClientProxy);
    getCondoInfo(data: LegacyCondoFilter): Promise<LegacyCondoInfoInterface[]>;
    getCondoSize(): Promise<number>;
    updateCondo(data: LegacyCondoInfoInterface): Promise<LegacyCondoInfoInterface>;
    getModulockers(data: LegacyCondoFilter): Promise<LegacyCondoModulockerInfo[]>;
    getModulockerSize(): Promise<number>;
    updateModulocker(data: LegacyCondoModulockerInfo): Promise<LegacyCondoModulockerInfo>;
    getAddressByCondo(data: RequestModulockerAddressInterface): Promise<ModulockerAddressInfoInterface>;
}
