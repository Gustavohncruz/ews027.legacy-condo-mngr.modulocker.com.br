import { ClientProxy } from "@nestjs/microservices";
import { IEzVaultGenerated, IEzVaultOpenBoxGenerate, IEzVaultMaintenanceGenerate, IEzVaultAdminEmergencyOpenGenerate, IEzVaultAdminOpenBoxGenerate, IEzVaultAdminCollectGenerate, IEzVaultAdminAppendGenerate, IEzVaultAdminBoxResolveGenerate, IEzVaultCollectGenerate, IEzVaultCorreiosProfileGenerate, IEzVaultAlarmCommandGenerate, IEzVaultPickupExtendedGenerate, IEzVaultLegacyGenerated, IEzVaultLegacyPickupExtendedGenerate } from "src/components/ec010.types.modulocker.com.br/ews-007/ez-vault/ez-vault-generator.types";
export declare class BusEzVaultService {
    private readonly client;
    constructor(client: ClientProxy);
    createOpenBoxTicket(data: IEzVaultOpenBoxGenerate): Promise<IEzVaultGenerated>;
    createMaintenanceTicket(data: IEzVaultMaintenanceGenerate): Promise<IEzVaultGenerated>;
    createAdminEmergencyOpenTicket(data: IEzVaultAdminEmergencyOpenGenerate): Promise<IEzVaultGenerated>;
    createAdminOpenBoxTicket(data: IEzVaultAdminOpenBoxGenerate): Promise<IEzVaultGenerated>;
    createAdminCollectTicket(data: IEzVaultAdminCollectGenerate): Promise<IEzVaultGenerated>;
    createAdminAppendTicket(data: IEzVaultAdminAppendGenerate): Promise<IEzVaultGenerated>;
    createAdminBoxResolveTicket(data: IEzVaultAdminBoxResolveGenerate): Promise<IEzVaultGenerated>;
    createCollectTicket(data: IEzVaultCollectGenerate): Promise<IEzVaultGenerated>;
    createCorreiosProfileTicket(data: IEzVaultCorreiosProfileGenerate): Promise<IEzVaultGenerated>;
    createAlarmCommandTicket(data: IEzVaultAlarmCommandGenerate): Promise<IEzVaultGenerated>;
    createPickupExtendedTicket(data: IEzVaultPickupExtendedGenerate): Promise<IEzVaultGenerated>;
    createLegacyPickupExtendedTicket(data: IEzVaultLegacyPickupExtendedGenerate): Promise<IEzVaultLegacyGenerated>;
}
