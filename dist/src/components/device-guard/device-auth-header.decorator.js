"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceHeader = void 0;
const common_1 = require("@nestjs/common");
exports.DeviceHeader = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.headers['device'];
});
//# sourceMappingURL=device-auth-header.decorator.js.map