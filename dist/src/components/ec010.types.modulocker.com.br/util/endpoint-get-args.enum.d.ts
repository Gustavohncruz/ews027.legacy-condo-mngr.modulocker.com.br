import { FilterDTO } from '../../ec004.filter.modulocker.com.br/filter.dto';
import { SystemBaseEntity } from 'src/components/ec001.base-entities.modulocker.com.br/baseEntity/baseEntity.entity';
export declare enum GetArgs {
    size = "size",
    queries = "queries"
}
export declare function executeQuery(args: string, filter: FilterDTO, list: (filter: FilterDTO) => Promise<SystemBaseEntity[]>, count: (filter: FilterDTO) => Promise<number>, queries: () => any[]): Promise<SystemBaseEntity[] | number | any>;
