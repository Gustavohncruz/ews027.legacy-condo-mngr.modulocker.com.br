"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyModulockerListenerModule = void 0;
const common_1 = require("@nestjs/common");
const legacy_modulocker_listener_1 = require("./legacy-modulocker.listener");
const modulocker_module_1 = require("../../services/delphi/modulocker/modulocker.module");
let LegacyModulockerListenerModule = class LegacyModulockerListenerModule {
};
exports.LegacyModulockerListenerModule = LegacyModulockerListenerModule;
exports.LegacyModulockerListenerModule = LegacyModulockerListenerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            modulocker_module_1.ModulockerServiceModule
        ],
        providers: [
            legacy_modulocker_listener_1.LegacyModulockerListenerService
        ],
        exports: [
            legacy_modulocker_listener_1.LegacyModulockerListenerService
        ]
    })
], LegacyModulockerListenerModule);
//# sourceMappingURL=legacy-modulocker.module.js.map