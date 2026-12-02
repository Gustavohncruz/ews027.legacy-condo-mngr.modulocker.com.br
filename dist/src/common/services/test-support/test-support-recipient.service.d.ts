import { DataSource } from "typeorm";
import { CondoAdminUserCommandService } from "src/common/services/delphi/condo-admin/condo-admin-user-command.service";
import { Dev027RecipientCreateRequest, Dev027RecipientCreateResult } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";
export declare class TestSupportRecipientService {
    private readonly dataSource;
    private readonly commands;
    constructor(dataSource: DataSource, commands: CondoAdminUserCommandService);
    create(request: Dev027RecipientCreateRequest): Promise<Dev027RecipientCreateResult>;
}
