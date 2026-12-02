import { CondoInsertDTO, CondoUpdateDTO } from "src/common/controllers/condo/types/condo-update.dto";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { CondoLegacyUpdateInterface } from "src/common/models/delphi/Condo/condo.interface";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { DataSource, Repository } from "typeorm";
export declare function removeAcento(texto: string): string;
export declare function idSiteDoDelphi(razaoSocial: string, agora?: Date): string;
export declare class CondoLegacyService extends ListAndCountService<MlInstall> {
    private readonly mlInstallRepo;
    private dataSource;
    protected entityClass: any;
    constructor(mlInstallRepo: Repository<MlInstall>, dataSource: DataSource);
    private idSiteLivre;
    insertCondoInfo(dto: CondoInsertDTO): Promise<any>;
    updateCondoInfo(data: CondoLegacyUpdateInterface): Promise<MlInstall>;
    updateCondo(dto: CondoUpdateDTO): Promise<any>;
    deleteCondo(uuidInstall: string): Promise<any>;
    importCondo(uuidInstall: string): Promise<any>;
}
