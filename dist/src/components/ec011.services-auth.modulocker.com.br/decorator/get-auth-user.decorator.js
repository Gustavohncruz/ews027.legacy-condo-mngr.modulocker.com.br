"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountId = exports.UserId = exports.User = void 0;
const common_1 = require("@nestjs/common");
exports.User = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
        throw new Error('Usuário não encontrado na requisição. Verifique se o JwtAuthGuard está sendo usado.');
    }
    if (data) {
        return user[data];
    }
    return user;
});
exports.UserId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.id) {
        throw new Error('ID do usuário não encontrado na requisição.');
    }
    return user.id;
});
exports.AccountId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.accountId) {
        throw new Error('ID da conta não encontrado na requisição.');
    }
    return user.accountId;
});
//# sourceMappingURL=get-auth-user.decorator.js.map