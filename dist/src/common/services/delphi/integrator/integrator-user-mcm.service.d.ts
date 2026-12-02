import { DataSource } from 'typeorm';
import { IntegradorUserToMcmDto } from 'src/common/controllers/integrator/types/integrator-user-mcm.dto';
import { IntegradorUpdateUserToMcmDto } from 'src/common/controllers/integrator/types/integrator-update-user-mcm.dto';
export declare class IntegratorUserMcmService {
    private dataSource;
    constructor(dataSource: DataSource);
    IntegratorAddUserToMCM(payload: IntegradorUserToMcmDto): Promise<IntegradorUserToMcmDto>;
    IntegratorUpdateUserToMCM(payload: IntegradorUpdateUserToMcmDto): Promise<IntegradorUpdateUserToMcmDto>;
    IntegratorUserToMcmDelete(uuidUsuarioMCM: string): Promise<void>;
    private addUserToMCMAntigo;
    private addUserToMCMNovo;
    private buildReturnObject;
}
