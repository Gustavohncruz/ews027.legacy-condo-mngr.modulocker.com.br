import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource } from "typeorm";
import { MlMcmComplementoPadrao } from "src/common/models/delphi/MlMcmComplementoPadrao/MlMcmComplementoPadrao.entity";
import { ComplementDefaultInsertDTO } from "src/common/controllers/complementDefault/types/complementDefault-insert.dto";
export declare class ComplementDefaultService extends ListAndCountService<MlMcmComplementoPadrao> {
    private dataSource;
    protected entityClass: any;
    constructor(dataSource: DataSource);
    upsertComplementDefaultModulocker(dto: ComplementDefaultInsertDTO): Promise<any>;
    deleteComplementDefaultModulocker(uuidMcm: string): Promise<void>;
}
