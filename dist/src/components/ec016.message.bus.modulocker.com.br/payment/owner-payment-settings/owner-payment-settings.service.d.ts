import { ClientProxy } from "@nestjs/microservices";
import { OwnerPaymentSettingsReqInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/owner-payment-settings/owner-payment-settings-req.interface";
import { OwnerPaymentSettingsCheckInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/owner-payment-settings/owner-payment-settings-check.interface";
export declare class BusOwnerPaymentSettingsService {
    private readonly client;
    constructor(client: ClientProxy);
    check(data: OwnerPaymentSettingsReqInterface): Promise<OwnerPaymentSettingsCheckInterface>;
}
