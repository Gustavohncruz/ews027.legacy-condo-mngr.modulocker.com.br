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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusTransactionController = void 0;
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const microservices_1 = require("@nestjs/microservices");
const common_1 = require("@nestjs/common");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const transaction_service_1 = require("../../services/delphi/transaction/transaction.service");
let BusTransactionController = class BusTransactionController {
    constructor(transactionService) {
        this.transactionService = transactionService;
    }
    async insertTransaction(data) {
        common_1.Logger.debug(`Insert Transaction Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Transação criada com sucesso"
        };
        try {
            const transaction = await this.transactionService.insertTransaction(data);
            response.payload = transaction;
            common_1.Logger.debug(`Insert Transaction Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Insert Transaction Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Transação';
            return response;
        }
    }
    async updateTransaction(data) {
        common_1.Logger.debug(`Update Transaction Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Transação atualizada com sucesso"
        };
        try {
            const transaction = await this.transactionService.updateTransaction(data);
            response.payload = transaction;
            common_1.Logger.debug(`Update Transaction Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Update Transaction Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Transação';
            common_1.Logger.debug('Update transaction erro -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
    }
    async isTransactionFinished(data) {
        common_1.Logger.debug(`Is Transaction Finished Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Consulta realizada com sucesso"
        };
        try {
            const isFinished = await this.transactionService.isTransactionFinished(data.transactionId);
            response.payload = { isFinished };
            common_1.Logger.debug(`Is Transaction Finished Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Is Transaction Finished Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao consultar Transação';
            return response;
        }
    }
};
exports.BusTransactionController = BusTransactionController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_transactionInsert }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTransactionController.prototype, "insertTransaction", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_transactionUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTransactionController.prototype, "updateTransaction", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_transactionIsFinished }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusTransactionController.prototype, "isTransactionFinished", null);
exports.BusTransactionController = BusTransactionController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [transaction_service_1.TransactionService])
], BusTransactionController);
//# sourceMappingURL=transaction.controller.js.map