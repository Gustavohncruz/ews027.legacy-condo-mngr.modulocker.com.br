import { AccountTypes } from "../account/account-types.enum";
export interface IQueryInfo {
    offset: number;
    limit: number;
    size: number;
    total: number;
}
export declare class IQueuryResult<T> {
    info: IQueryInfo;
    data: T;
    constructor(data: T, info: IQueryInfo);
    toJSON(): {
        info: IQueryInfo;
        data: {};
    };
}
export declare class IQueryResultForAccount<T> {
    info: IQueryInfo;
    data: T;
    account: AccountTypes;
    constructor(data: T, info: IQueryInfo, account: AccountTypes);
    toJSON(): {
        info: IQueryInfo;
        data: {};
    };
}
