"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionControllerModule = void 0;
const common_1 = require("@nestjs/common");
const transaction_module_1 = require("../../services/delphi/transaction/transaction.module");
const transaction_controller_1 = require("./transaction.controller");
const message_bus_module_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus.module");
let TransactionControllerModule = class TransactionControllerModule {
};
exports.TransactionControllerModule = TransactionControllerModule;
exports.TransactionControllerModule = TransactionControllerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            transaction_module_1.TransactionServiceModule,
            message_bus_module_1.MessageBusModule
        ],
        controllers: [
            transaction_controller_1.TransactionController
        ]
    })
], TransactionControllerModule);
//# sourceMappingURL=transaction.module.js.map