"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyInspectionServiceModule = void 0;
const common_1 = require("@nestjs/common");
const app_bff_module_1 = require("../app-bff/app-bff.module");
const legacy_inspection_service_1 = require("./legacy-inspection.service");
let LegacyInspectionServiceModule = class LegacyInspectionServiceModule {
};
exports.LegacyInspectionServiceModule = LegacyInspectionServiceModule;
exports.LegacyInspectionServiceModule = LegacyInspectionServiceModule = __decorate([
    (0, common_1.Module)({
        imports: [app_bff_module_1.AppBffServiceModule],
        providers: [legacy_inspection_service_1.LegacyInspectionService],
        exports: [legacy_inspection_service_1.LegacyInspectionService],
    })
], LegacyInspectionServiceModule);
//# sourceMappingURL=legacy-inspection.module.js.map