"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModuleControllerModule = void 0;
const common_1 = require("@nestjs/common");
const module_module_1 = require("../../services/delphi/module/module.module");
const module_controller_controller_1 = require("./module-controller.controller");
let ModuleControllerModule = class ModuleControllerModule {
};
exports.ModuleControllerModule = ModuleControllerModule;
exports.ModuleControllerModule = ModuleControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            module_module_1.ModuleServiceModule
        ],
        controllers: [
            module_controller_controller_1.ModuleController
        ]
    })
], ModuleControllerModule);
//# sourceMappingURL=module-controller.module.js.map