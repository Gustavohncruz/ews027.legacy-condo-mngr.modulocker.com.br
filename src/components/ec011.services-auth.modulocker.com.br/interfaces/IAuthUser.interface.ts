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

    /**
     * @description ids dos condomínios que o gestor administra, calculados no login e
     * gravados na sessão do Redis.
     *
     * O campo é opcional de propósito: contas que não são de gestor de condomínio (backoffice,
     * morador, etc.) simplesmente não o possuem, e sessões emitidas antes deste deploy também
     * não o terão — elas seguem válidas no Redis até expirar.
     */
    condoIds?: string[];

    token: string;
    refreshToken: string;
    compiledEndpoints?: any
}