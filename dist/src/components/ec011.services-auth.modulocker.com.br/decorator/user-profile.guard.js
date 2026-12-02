"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserProfileGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const has_profile_decorator_1 = require("./has-profile.decorator");
const account_types_enum_1 = require("../../ec010.types.modulocker.com.br/account/account-types.enum");
let UserProfileGuard = class UserProfileGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    getAccountTypeName(accountType) {
        switch (accountType) {
            case account_types_enum_1.AccountTypes.backoffice:
                return account_types_enum_1.AccountTypesNames.backoffice;
            case account_types_enum_1.AccountTypes.condoresident:
                return account_types_enum_1.AccountTypesNames.condoresident;
            case account_types_enum_1.AccountTypes.condomanager:
                return account_types_enum_1.AccountTypesNames.condomanager;
            case account_types_enum_1.AccountTypes.gvowner:
                return account_types_enum_1.AccountTypesNames.gvowner;
            case account_types_enum_1.AccountTypes.gvmanager:
                return account_types_enum_1.AccountTypesNames.gvmanager;
            case account_types_enum_1.AccountTypes.voltstationManager:
                return account_types_enum_1.AccountTypesNames.voltstationManager;
            default:
                return null;
        }
    }
    canActivate(context) {
        const requiredProfiles = this.reflector.getAllAndOverride(has_profile_decorator_1.USER_PROFILES_KEY, [context.getHandler(), context.getClass()]);
        if (!requiredProfiles || requiredProfiles.length === 0) {
            return true;
        }
        const errorMessage = this.reflector.getAllAndOverride(has_profile_decorator_1.USER_PROFILES_MESSAGE_KEY, [context.getHandler(), context.getClass()]) || 'Sem permissão para acessar este recurso';
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.HttpException('Usuário não autenticado', common_1.HttpStatus.UNAUTHORIZED);
        }
        if (user.accountType === undefined || user.accountType === null) {
            throw new common_1.HttpException('Tipo de conta não definido', common_1.HttpStatus.FORBIDDEN);
        }
        const userAccountTypeName = this.getAccountTypeName(user.accountType);
        if (!userAccountTypeName) {
            throw new common_1.HttpException('Tipo de conta inválido', common_1.HttpStatus.FORBIDDEN);
        }
        const hasRequiredProfile = requiredProfiles.includes(userAccountTypeName);
        if (!hasRequiredProfile) {
            throw new common_1.HttpException(errorMessage, common_1.HttpStatus.FORBIDDEN);
        }
        return true;
    }
};
exports.UserProfileGuard = UserProfileGuard;
exports.UserProfileGuard = UserProfileGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], UserProfileGuard);
//# sourceMappingURL=user-profile.guard.js.map