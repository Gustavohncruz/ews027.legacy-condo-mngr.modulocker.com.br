import { IQueuryResult } from './../ec010.types.modulocker.com.br/base-query-result/query-result.interface';
import { FilterDTO } from './filter.dto';
import { AccountTypes } from '../ec010.types.modulocker.com.br/account/account-types.enum';
import { FilterExportColumn } from './Model.filter';
export declare enum GetQueryType {
    size = "size",
    filters = "filters",
    list = "list",
    export = "export"
}
export declare enum FormatType {
    csv = "csv",
    excel = "excel"
}
interface IUrlArgsDto {
    account: string | AccountTypes;
    args?: GetQueryType;
}
export declare class UrlArgsDto implements IUrlArgsDto {
    account: string;
    args?: GetQueryType;
    format?: FormatType;
}
export declare abstract class EntityFilterservice {
    abstract list(filter: FilterDTO, account: AccountTypes, user: any): Promise<any[]>;
    abstract count(filter: FilterDTO, account: AccountTypes, user: any): Promise<number>;
    private expandData;
    protected createFile(settings: FilterExportColumn[], data: any[], excel: boolean, worksheetName: string): Promise<any>;
    static execute(args: UrlArgsDto, instance: EntityFilterservice, filter: FilterDTO, filterClass: any, user?: any): Promise<IQueuryResult<any> | number | any>;
    static executeForAccount(args: UrlArgsDto, instance: EntityFilterservice, filter: FilterDTO, filterClass: any, user?: any): Promise<IQueuryResult<any> | number | any>;
}
export {};
