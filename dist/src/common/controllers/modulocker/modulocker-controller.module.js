"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerControllerModule = void 0;
const modulocker_module_1 = require("../../services/delphi/modulocker/modulocker.module");
const modulocker_controller_controller_1 = require("./modulocker-controller.controller");
const common_1 = require("@nestjs/common");
let ModulockerControllerModule = class ModulockerControllerModule {
};
exports.ModulockerControllerModule = ModulockerControllerModule;
exports.ModulockerControllerModule = ModulockerControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            modulocker_module_1.ModulockerServiceModule
        ],
        controllers: [
            modulocker_controller_controller_1.ModulockerController
        ]
    })
], ModulockerControllerModule);
//# sourceMappingURL=modulocker-controller.module.js.map