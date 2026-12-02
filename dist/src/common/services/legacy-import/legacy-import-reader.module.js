"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyImportReaderModule = void 0;
const common_1 = require("@nestjs/common");
const transaction_module_1 = require("../delphi/transaction/transaction.module");
const legacy_import_reader_service_1 = require("./legacy-import-reader.service");
const legacy_condo_snapshot_assembler_1 = require("./assemblers/legacy-condo-snapshot.assembler");
const legacy_delivery_page_assembler_1 = require("./assemblers/legacy-delivery-page.assembler");
const legacy_settings_assembler_1 = require("./assemblers/legacy-settings.assembler");
let LegacyImportReaderModule = class LegacyImportReaderModule {
};
exports.LegacyImportReaderModule = LegacyImportReaderModule;
exports.LegacyImportReaderModule = LegacyImportReaderModule = __decorate([
    (0, common_1.Module)({
        imports: [
            transaction_module_1.TransactionServiceModule,
        ],
        providers: [
            legacy_import_reader_service_1.LegacyImportReaderService,
            legacy_condo_snapshot_assembler_1.LegacyCondoSnapshotAssembler,
            legacy_settings_assembler_1.LegacySettingsAssembler,
            legacy_delivery_page_assembler_1.LegacyDeliveryPageAssembler,
        ],
        exports: [
            legacy_import_reader_service_1.LegacyImportReaderService,
        ]
    })
], LegacyImportReaderModule);
//# sourceMappingURL=legacy-import-reader.module.js.map