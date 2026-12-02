"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryControllerModule = void 0;
const common_1 = require("@nestjs/common");
const legacy_delivery_module_1 = require("../../services/delphi/legacy-delivery/legacy-delivery.module");
const legacy_delivery_controller_1 = require("./legacy-delivery.controller");
let LegacyDeliveryControllerModule = class LegacyDeliveryControllerModule {
};
exports.LegacyDeliveryControllerModule = LegacyDeliveryControllerModule;
exports.LegacyDeliveryControllerModule = LegacyDeliveryControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [legacy_delivery_module_1.LegacyDeliveryServiceModule],
        controllers: [legacy_delivery_controller_1.LegacyDeliveryController],
    })
], LegacyDeliveryControllerModule);
//# sourceMappingURL=legacy-delivery.module.js.map