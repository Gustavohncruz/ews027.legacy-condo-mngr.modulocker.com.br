"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusLegacyImportControllerModule = void 0;
const common_1 = require("@nestjs/common");
const legacy_import_reader_module_1 = require("../../services/legacy-import/legacy-import-reader.module");
const legacy_app_only_service_1 = require("../../services/legacy-import/legacy-app-only.service");
const legacy_import_controller_1 = require("./legacy-import.controller");
let BusLegacyImportControllerModule = class BusLegacyImportControllerModule {
};
exports.BusLegacyImportControllerModule = BusLegacyImportControllerModule;
exports.BusLegacyImportControllerModule = BusLegacyImportControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            legacy_import_reader_module_1.LegacyImportReaderModule,
        ],
        controllers: [
            legacy_import_controller_1.BusLegacyImportController,
        ],
        providers: [
            legacy_app_only_service_1.LegacyAppOnlyService,
        ],
    })
], BusLegacyImportControllerModule);
//# sourceMappingURL=legacy-import.module.js.map