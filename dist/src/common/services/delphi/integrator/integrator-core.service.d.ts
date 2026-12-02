import { DataSource } from 'typeorm';
import { IntegratorUpdateDto } from 'src/common/controllers/integrator/types/integrator-update.dto';
export declare class IntegratorCoreService {
    private dataSource;
    constructor(dataSource: DataSource);
    IntegratorUpdate(payloadArray: IntegratorUpdateDto[]): Promise<any[]>;
    IntegratorDelete(uuidIntegrador: string): Promise<boolean>;
}
