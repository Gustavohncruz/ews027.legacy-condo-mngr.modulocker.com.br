"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IQueryResultForAccount = exports.IQueuryResult = void 0;
class IQueuryResult {
    constructor(data, info) {
        this.data = data;
        this.info = info;
    }
    toJSON() {
        let serializedData = {};
        if (this.data) {
            if (Array.isArray(this.data))
                serializedData = this.data.map((dat) => {
                    return dat['serialize'] ? dat['serialize']() : dat;
                });
            else
                serializedData = this.data['serialize'] ? this.data['serialize']() : this.data;
        }
        else {
            this.data = undefined;
        }
        return {
            info: this.info,
            data: serializedData
        };
    }
}
exports.IQueuryResult = IQueuryResult;
class IQueryResultForAccount {
    constructor(data, info, account) {
        this.data = data;
        this.info = info;
        this.account = account;
    }
    toJSON() {
        let serializedData = {};
        if (this.data) {
            if (Array.isArray(this.data))
                serializedData = this.data.map((dat) => {
                    return dat['serialize'] ? dat['serialize'](undefined, this.account) : dat;
                });
            else
                serializedData = this.data['serialize'] ? this.data['serialize'](undefined, this.account) : this.data;
        }
        else {
            this.data = undefined;
        }
        return {
            info: this.info,
            data: serializedData
        };
    }
}
exports.IQueryResultForAccount = IQueryResultForAccount;
//# sourceMappingURL=query-result.interface.js.map