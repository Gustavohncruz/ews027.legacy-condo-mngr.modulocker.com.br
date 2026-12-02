import { EntityLifeState } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { SystemBaseEntityFull } from "src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity";
import { Repository } from "typeorm";
import { QueryFormaterInterface } from "../ec010.types.modulocker.com.br/condo-admin/query-result.interface";
export declare abstract class ListAndCountService<T> {
    protected repository: Repository<T>;
    protected relations: string[];
    protected abstract entityClass: any;
    list(filter: FilterData): Promise<QueryFormaterInterface>;
    count(filter: FilterData): Promise<number>;
    protected changeLifeState(entity: SystemBaseEntityFull, state: EntityLifeState): Promise<SystemBaseEntityFull>;
    inactive(id: string): Promise<SystemBaseEntityFull>;
    reactive(id: string): Promise<SystemBaseEntityFull>;
    update(updateData: any): Promise<SystemBaseEntityFull>;
}
