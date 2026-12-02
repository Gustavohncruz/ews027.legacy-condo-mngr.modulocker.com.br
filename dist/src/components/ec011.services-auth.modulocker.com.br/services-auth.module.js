"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServicesAuthModule = void 0;
const passport_1 = require("@nestjs/passport");
const services_auth_service_1 = require("./services-auth.service");
const common_1 = require("@nestjs/common");
const mem_storage_module_1 = require("../../common/providers/memStorage/mem-storage.module");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const jwt_1 = require("@nestjs/jwt");
let ServicesAuthModule = class ServicesAuthModule {
};
exports.ServicesAuthModule = ServicesAuthModule;
exports.ServicesAuthModule = ServicesAuthModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            passport_1.PassportModule,
            mem_storage_module_1.MemStorageModule,
            jwt_1.JwtModule.register({
                secret: process.env.JWT_KEY,
                signOptions: {
                    expiresIn: +process.env.JWT_EXPIRES * 3600
                }
            }),
        ],
        providers: [
            services_auth_service_1.ModulockerAuthService,
            jwt_strategy_1.JwtStrategy
        ],
        exports: [
            services_auth_service_1.ModulockerAuthService
        ]
    })
], ServicesAuthModule);
//# sourceMappingURL=services-auth.module.js.map