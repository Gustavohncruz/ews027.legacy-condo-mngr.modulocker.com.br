"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusComplementDefaultControllerModule = void 0;
const common_1 = require("@nestjs/common");
const complementDefault_module_1 = require("../../services/delphi/complementDefault/complementDefault.module");
const complementDefault_controller_1 = require("./complementDefault.controller");
let BusComplementDefaultControllerModule = class BusComplementDefaultControllerModule {
};
exports.BusComplementDefaultControllerModule = BusComplementDefaultControllerModule;
exports.BusComplementDefaultControllerModule = BusComplementDefaultControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            complementDefault_module_1.ComplementDefaultServiceModule,
        ],
        controllers: [
            complementDefault_controller_1.BusComplementDefaultController
        ]
    })
], BusComplementDefaultControllerModule);
//# sourceMappingURL=complementDefault.module.js.map