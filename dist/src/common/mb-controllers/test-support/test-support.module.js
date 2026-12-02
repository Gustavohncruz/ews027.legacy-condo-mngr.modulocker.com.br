"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusTestSupportControllerModule = void 0;
const common_1 = require("@nestjs/common");
const test_support_module_1 = require("../../services/test-support/test-support.module");
const test_support_recipient_module_1 = require("../../services/test-support/test-support-recipient.module");
const test_support_controller_1 = require("./test-support.controller");
let BusTestSupportControllerModule = class BusTestSupportControllerModule {
};
exports.BusTestSupportControllerModule = BusTestSupportControllerModule;
exports.BusTestSupportControllerModule = BusTestSupportControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [test_support_module_1.TestSupportServiceModule, test_support_recipient_module_1.TestSupportRecipientModule],
        controllers: [test_support_controller_1.BusTestSupportController],
    })
], BusTestSupportControllerModule);
//# sourceMappingURL=test-support.module.js.map