"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusAppBffControllerModule = void 0;
const common_1 = require("@nestjs/common");
const app_bff_controller_1 = require("./app-bff.controller");
const app_bff_module_1 = require("../../services/delphi/app-bff/app-bff.module");
let BusAppBffControllerModule = class BusAppBffControllerModule {
};
exports.BusAppBffControllerModule = BusAppBffControllerModule;
exports.BusAppBffControllerModule = BusAppBffControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [app_bff_module_1.AppBffServiceModule],
        controllers: [app_bff_controller_1.BusAppBffController],
    })
], BusAppBffControllerModule);
//# sourceMappingURL=app-bff.module.js.map