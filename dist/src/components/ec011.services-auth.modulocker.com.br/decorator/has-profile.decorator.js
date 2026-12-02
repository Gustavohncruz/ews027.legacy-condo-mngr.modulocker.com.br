"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackofficeAndManagersOnly = exports.AllManagersOnly = exports.OwnerAndManagerOnly = exports.CondoManagementOnly = exports.GvManagerOnly = exports.GvOwnerOnly = exports.CondoManagerOnly = exports.CondoResidentOnly = exports.BackofficeOnly = exports.UserHasProfile = exports.USER_PROFILES_MESSAGE_KEY = exports.USER_PROFILES_KEY = void 0;
const common_1 = require("@nestjs/common");
const user_profile_guard_1 = require("./user-profile.guard");
const account_types_enum_1 = require("../../ec010.types.modulocker.com.br/account/account-types.enum");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
exports.USER_PROFILES_KEY = 'userProfiles';
exports.USER_PROFILES_MESSAGE_KEY = 'userProfilesMessage';
const UserHasProfile = (options) => {
    const { profiles, message = 'Sem permissão para acessar este recurso' } = options;
    return (0, common_1.applyDecorators)((0, common_1.SetMetadata)(exports.USER_PROFILES_KEY, profiles), (0, common_1.SetMetadata)(exports.USER_PROFILES_MESSAGE_KEY, message), (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, user_profile_guard_1.UserProfileGuard));
};
exports.UserHasProfile = UserHasProfile;
const BackofficeOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.backoffice],
    message: message || 'Acesso restrito ao backoffice'
});
exports.BackofficeOnly = BackofficeOnly;
const CondoResidentOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.condoresident],
    message: message || 'Acesso restrito a moradores de condomínio'
});
exports.CondoResidentOnly = CondoResidentOnly;
const CondoManagerOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.condomanager],
    message: message || 'Acesso restrito a gerentes de condomínio'
});
exports.CondoManagerOnly = CondoManagerOnly;
const GvOwnerOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.gvowner],
    message: message || 'Acesso restrito a proprietários'
});
exports.GvOwnerOnly = GvOwnerOnly;
const GvManagerOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.gvmanager],
    message: message || 'Acesso restrito a gerentes'
});
exports.GvManagerOnly = GvManagerOnly;
const CondoManagementOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.condomanager, account_types_enum_1.AccountTypesNames.backoffice],
    message: message || 'Acesso restrito à gestão de condomínio'
});
exports.CondoManagementOnly = CondoManagementOnly;
const OwnerAndManagerOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.gvowner, account_types_enum_1.AccountTypesNames.gvmanager],
    message: message || 'Acesso restrito a proprietários e gerentes'
});
exports.OwnerAndManagerOnly = OwnerAndManagerOnly;
const AllManagersOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.condomanager, account_types_enum_1.AccountTypesNames.gvmanager],
    message: message || 'Acesso restrito a gerentes'
});
exports.AllManagersOnly = AllManagersOnly;
const BackofficeAndManagersOnly = (message) => (0, exports.UserHasProfile)({
    profiles: [account_types_enum_1.AccountTypesNames.backoffice, account_types_enum_1.AccountTypesNames.condomanager, account_types_enum_1.AccountTypesNames.gvmanager],
    message: message || 'Acesso restrito ao backoffice e gerentes'
});
exports.BackofficeAndManagersOnly = BackofficeAndManagersOnly;
//# sourceMappingURL=has-profile.decorator.js.map