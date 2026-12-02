import { ClientProxy } from "@nestjs/microservices";
import { CondoAdminCreateInterface, CondoAdminInfo } from "src/components/ec010.types.modulocker.com.br/condo-admin/condo-admin.interface";
export declare class BusCondoAdmin {
    private readonly client;
    constructor(client: ClientProxy);
    createAdmin(data: CondoAdminCreateInterface): Promise<{
        id: string;
    }>;
    findAdmin(phone: string): Promise<CondoAdminInfo>;
}
