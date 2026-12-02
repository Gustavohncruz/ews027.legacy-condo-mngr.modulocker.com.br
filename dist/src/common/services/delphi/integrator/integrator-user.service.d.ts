import { IntegratorUserInsertDto } from 'src/common/controllers/integrator/types/integrator-user-insert.dto';
import { DataSource } from 'typeorm';
import { ISearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface';
import { IntegratorUserUpdateDto } from 'src/common/controllers/integrator/types/integrator-user-update.dto';
import { IntegratorUserQtdDto } from 'src/common/controllers/integrator/types/integrator-user-qtd.dtos';
import { IntegradorUserSearchDto } from 'src/common/controllers/integrator/types/integrator-user-search.dto';
import { IUserSearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-search.interface';
export declare class IntegratorUserService {
    private dataSource;
    constructor(dataSource: DataSource);
    IntegratorUserInsert(payload: IntegratorUserInsertDto): Promise<IntegratorUserInsertDto[]>;
    IntegratorUserUpdate(payload: IntegratorUserUpdateDto): Promise<IntegratorUserUpdateDto>;
    IntegratorUserDelete(uuid: string): Promise<void>;
    IntegratorUserQTD(payload: ISearchPayload): Promise<IntegratorUserQtdDto>;
    IntegratorUserSearch(payload: IUserSearchPayload): Promise<IntegradorUserSearchDto[]>;
}
