import { AccountTypes } from "../account/account-types.enum";

export interface IQueryInfo {
    offset: number,
    limit: number,
    size: number,
    total: number    
}

export class IQueuryResult<T> {    
    info: IQueryInfo;
    data: T

    constructor(data:T,info: IQueryInfo) {

        this.data = data;
        this.info = info;
    }

    toJSON(){

        let serializedData = {};

        if(this.data) {

            if(Array.isArray(this.data))
                serializedData = this.data.map((dat)=> {
                    return dat['serialize']?dat['serialize']():dat
                })
            else 
                serializedData = this.data['serialize']?this.data['serialize']():this.data;            
        } else {

            this.data = undefined;
        }

        return {
            info: this.info,
            data: serializedData
        }
    }    
}

export class IQueryResultForAccount<T> {
    info: IQueryInfo;
    data: T
    account: AccountTypes

    constructor(data:T,info: IQueryInfo, account: AccountTypes) {

        this.data = data;
        this.info = info;
        this.account = account;
    }

    toJSON(){

        let serializedData = {};

        if(this.data) {

            if(Array.isArray(this.data))
                serializedData = this.data.map((dat)=> {
                    return dat['serialize']?dat['serialize'](undefined,this.account):dat
                })
            else 
                serializedData = this.data['serialize']?this.data['serialize'](undefined,this.account):this.data;            
        } else {

            this.data = undefined;
        }

        return {
            info: this.info,
            data: serializedData
        }
    }      
}