import { AccountTypes } from './../../ec010.types.modulocker.com.br/account/account-types.enum';
import { IPageInfo } from './IPageInfo';
export interface IAuthUser {
    id?: string;
    name: string;
    phone: string;
    email: string;
    isHandi: boolean;
    receiveOnRegularBoxes: boolean;
    accountType: AccountTypes;
    accountId: string;
    pages: IPageInfo[];
    endPoints: string[];
    accountArgs: any;
    condoIds?: string[];
    token: string;
    refreshToken: string;
    compiledEndpoints?: any;
}
