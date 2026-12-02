"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusIntegratorModule = void 0;
const common_1 = require("@nestjs/common");
const integrator_module_1 = require("../../services/delphi/integrator/integrator.module");
const bus_integrator_controller_1 = require("./bus-integrator.controller");
let BusIntegratorModule = class BusIntegratorModule {
};
exports.BusIntegratorModule = BusIntegratorModule;
exports.BusIntegratorModule = BusIntegratorModule = __decorate([
    (0, common_1.Module)({
        imports: [
            integrator_module_1.IntegratorServiceModule,
        ],
        controllers: [
            bus_integrator_controller_1.BusIntegratorController
        ]
    })
], BusIntegratorModule);
//# sourceMappingURL=bus-integrator.module.js.map