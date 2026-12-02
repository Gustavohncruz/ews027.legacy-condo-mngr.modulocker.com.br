"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RpcErrorLoggerInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const rxjs_2 = require("rxjs");
let RpcErrorLoggerInterceptor = class RpcErrorLoggerInterceptor {
    constructor() {
        this.logger = new common_1.Logger('RPC');
    }
    intercept(context, next) {
        const rpcContext = context.switchToRpc();
        const data = rpcContext.getData();
        const pattern = rpcContext.getContext();
        return next.handle().pipe((0, rxjs_1.catchError)((err) => {
            this.logger.error(`Erro no pattern: ${JSON.stringify(pattern)}\nDados: ${JSON.stringify(data)}\nErro: ${err?.message || err}`, err?.stack);
            return (0, rxjs_2.throwError)(() => err);
        }));
    }
};
exports.RpcErrorLoggerInterceptor = RpcErrorLoggerInterceptor;
exports.RpcErrorLoggerInterceptor = RpcErrorLoggerInterceptor = __decorate([
    (0, common_1.Injectable)()
], RpcErrorLoggerInterceptor);
//# sourceMappingURL=ml-log.interceptors.js.map