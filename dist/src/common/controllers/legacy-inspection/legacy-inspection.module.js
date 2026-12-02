"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyInspectionControllerModule = void 0;
const common_1 = require("@nestjs/common");
const legacy_inspection_module_1 = require("../../services/delphi/legacy-inspection/legacy-inspection.module");
const legacy_inspection_controller_1 = require("./legacy-inspection.controller");
let LegacyInspectionControllerModule = class LegacyInspectionControllerModule {
};
exports.LegacyInspectionControllerModule = LegacyInspectionControllerModule;
exports.LegacyInspectionControllerModule = LegacyInspectionControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [legacy_inspection_module_1.LegacyInspectionServiceModule],
        controllers: [legacy_inspection_controller_1.LegacyInspectionController],
    })
], LegacyInspectionControllerModule);
//# sourceMappingURL=legacy-inspection.module.js.map