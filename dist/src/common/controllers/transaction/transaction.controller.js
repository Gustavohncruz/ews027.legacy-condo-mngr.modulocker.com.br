"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const transaction_insert_dto_1 = require("./types/transaction-insert.dto");
const transaction_update_dto_1 = require("./types/transaction-update.dto");
const transaction_service_1 = require("../../services/delphi/transaction/transaction.service");
let TransactionController = class TransactionController {
    constructor(transactionService) {
        this.transactionService = transactionService;
    }
    async insertTransaction(dto) {
        return await this.transactionService.insertTransaction(dto);
    }
    async updateTransaction(dto) {
        return await this.transactionService.updateTransaction(dto);
    }
};
exports.TransactionController = TransactionController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Inserir transação",
        description: "Realiza a inclusão de uma lista de transação.",
    }),
    (0, swagger_1.ApiBody)({
        type: [transaction_insert_dto_1.TransactionInsertDTO],
        description: "Lista de transação para inclusão",
    }),
    (0, swagger_1.ApiCreatedResponse)({
        description: "transação inseridas com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar inclusão.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [transaction_insert_dto_1.TransactionInsertDTO]),
    __metadata("design:returntype", Promise)
], TransactionController.prototype, "insertTransaction", null);
__decorate([
    (0, common_1.Patch)(),
    (0, swagger_1.ApiOperation)({
        summary: "Atualizar transações",
        description: "Realiza a atualização de uma lista de transações.",
    }),
    (0, swagger_1.ApiBody)({
        type: [transaction_update_dto_1.TransactionUpdateDTO],
        description: "Lista de transações para atualização",
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: "Transações atualizados com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar atualização.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [transaction_update_dto_1.TransactionUpdateDTO]),
    __metadata("design:returntype", Promise)
], TransactionController.prototype, "updateTransaction", null);
exports.TransactionController = TransactionController = __decorate([
    (0, common_1.Controller)({
        path: "transaction",
        version: '1'
    }),
    __metadata("design:paramtypes", [transaction_service_1.TransactionService])
], TransactionController);
//# sourceMappingURL=transaction.controller.js.map