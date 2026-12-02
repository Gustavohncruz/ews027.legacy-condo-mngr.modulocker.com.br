"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestSupportRecipientModule = void 0;
const common_1 = require("@nestjs/common");
const condo_admin_module_1 = require("../delphi/condo-admin/condo-admin.module");
const test_support_recipient_service_1 = require("./test-support-recipient.service");
let TestSupportRecipientModule = class TestSupportRecipientModule {
};
exports.TestSupportRecipientModule = TestSupportRecipientModule;
exports.TestSupportRecipientModule = TestSupportRecipientModule = __decorate([
    (0, common_1.Module)({
        imports: [condo_admin_module_1.CondoAdminServiceModule],
        providers: [test_support_recipient_service_1.TestSupportRecipientService],
        exports: [test_support_recipient_service_1.TestSupportRecipientService],
    })
], TestSupportRecipientModule);
//# sourceMappingURL=test-support-recipient.module.js.map