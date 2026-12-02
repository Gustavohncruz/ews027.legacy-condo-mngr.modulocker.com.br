"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryServiceModule = void 0;
const common_1 = require("@nestjs/common");
const app_bff_module_1 = require("../app-bff/app-bff.module");
const legacy_delivery_query_service_1 = require("./legacy-delivery-query.service");
const legacy_delivery_actions_service_1 = require("./legacy-delivery-actions.service");
const legacy_delivery_view_assembler_1 = require("./legacy-delivery-view.assembler");
let LegacyDeliveryServiceModule = class LegacyDeliveryServiceModule {
};
exports.LegacyDeliveryServiceModule = LegacyDeliveryServiceModule;
exports.LegacyDeliveryServiceModule = LegacyDeliveryServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [app_bff_module_1.AppBffServiceModule],
        providers: [
            legacy_delivery_query_service_1.LegacyDeliveryQueryService,
            legacy_delivery_actions_service_1.LegacyDeliveryActionsService,
            legacy_delivery_view_assembler_1.LegacyDeliveryViewAssembler,
        ],
        exports: [
            legacy_delivery_query_service_1.LegacyDeliveryQueryService,
            legacy_delivery_actions_service_1.LegacyDeliveryActionsService,
        ],
    })
], LegacyDeliveryServiceModule);
//# sourceMappingURL=legacy-delivery.module.js.map