import { DataSource } from 'typeorm';
import { RegisterMCMDto } from 'src/common/controllers/integrator/types/integrator-mcm-search.dto';
import { ISearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface';
import { McmHttpClientHelper } from 'src/common/helper/mcm-http-client.helper';
export declare class IntegratorMcmService {
    private dataSource;
    private readonly mcmHttpClient;
    constructor(dataSource: DataSource, mcmHttpClient: McmHttpClientHelper);
    IntegratorMCMSearch(payload: ISearchPayload): Promise<RegisterMCMDto[]>;
    IntegratorGetStatus(uuidMcm: string): Promise<any>;
}
