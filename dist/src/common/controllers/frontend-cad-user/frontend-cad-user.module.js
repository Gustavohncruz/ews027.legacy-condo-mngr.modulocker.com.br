"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrontendCadUserControllerModule = void 0;
const common_1 = require("@nestjs/common");
const frontend_cad_user_controller_1 = require("./frontend-cad-user.controller");
const user_module_1 = require("../../services/delphi/user/user.module");
let FrontendCadUserControllerModule = class FrontendCadUserControllerModule {
};
exports.FrontendCadUserControllerModule = FrontendCadUserControllerModule;
exports.FrontendCadUserControllerModule = FrontendCadUserControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            user_module_1.UserServiceModule,
        ],
        controllers: [
            frontend_cad_user_controller_1.FrontendCadUserController,
        ],
    })
], FrontendCadUserControllerModule);
//# sourceMappingURL=frontend-cad-user.module.js.map