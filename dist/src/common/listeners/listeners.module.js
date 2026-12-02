"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListenerModule = void 0;
const legacy_modulocker_module_1 = require("./legacy-modulocker/legacy-modulocker.module");
const common_1 = require("@nestjs/common");
let ListenerModule = class ListenerModule {
};
exports.ListenerModule = ListenerModule;
exports.ListenerModule = ListenerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            legacy_modulocker_module_1.LegacyModulockerListenerModule,
        ],
    })
], ListenerModule);
//# sourceMappingURL=listeners.module.js.map