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
exports.BusIntegratorController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const integrator_service_1 = require("../../services/delphi/integrator/integrator.service");
let BusIntegratorController = class BusIntegratorController {
    constructor(service) {
        this.service = service;
    }
    async IntegratorUserInsert(data) {
        try {
            const users = await this.service.IntegratorUserInsert(data);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Usuários integrados com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao integrar os usuários',
            };
        }
    }
    async IntegratorUserUpdate(data) {
        try {
            const users = await this.service.IntegratorUserUpdate(data);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Usuários atualizados com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao integrar os usuários',
            };
        }
    }
    async IntegratorTransactionPending(payload) {
        try {
            const transaction = await this.service.IntegratorTransactionPending(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Transação pendente atualizada com sucesso',
                payload: transaction,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar transação pendente',
            };
        }
    }
    async IntegratorTransactionDelete(payload) {
        try {
            const transaction = await this.service.IntegratorTransactionDelete(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Transação excluida com sucesso',
                payload: transaction,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir transação',
            };
        }
    }
    async IntegratorUpdate(payload) {
        try {
            const transaction = await this.service.IntegratorUpdate(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Integrador atualizado com sucesso',
                payload: transaction,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar o integrador',
            };
        }
    }
    async IntegratorUserQTD(payload) {
        try {
            const users = await this.service.IntegratorUserQTD(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta quantidade dos Usuários realizada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar quantidade de usuários via integrador',
            };
        }
    }
    async IntegratorUserSearch(payload) {
        try {
            const users = await this.service.IntegratorUserSearch(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta os Usuários realizada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Usuários via integrador',
            };
        }
    }
    async IntegratorUserDelete(uuid) {
        try {
            const users = await this.service.IntegratorUserDelete(uuid);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Usuário excluído realizada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o Usuário via integrador',
            };
        }
    }
    async IntegratorDelete(uuid) {
        try {
            const users = await this.service.IntegratorDelete(uuid);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Integrador excluído com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o INtegrador via integrador',
            };
        }
    }
    async IntegratorAddUserToMCM(payload) {
        try {
            const users = await this.service.IntegratorAddUserToMCM(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Created,
                message: 'Vinculo do Usuário ao Mcm realizado com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao vincular o Usuário ao Mcm via integrador',
            };
        }
    }
    async IntegratorUpdateUserToMCM(payload) {
        try {
            const users = await this.service.IntegratorUpdateUserToMCM(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Vinculo do Usuário ao Mcm atualizado com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao atualizar vincular do Usuário ao Mcm via integrador',
            };
        }
    }
    async IntegratorMCMSearch(payload) {
        try {
            const users = await this.service.IntegratorMCMSearch(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta dos Condomínios realizada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Condomínios via integrador',
            };
        }
    }
    async IntegratorGetStatus(uuidMcm) {
        try {
            const users = await this.service.IntegratorGetStatus(uuidMcm);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta dos Condomínios realizada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consulta os Condomínios via integrador',
            };
        }
    }
    async IntegratorUserToMcmDelete(uuid) {
        try {
            const users = await this.service.IntegratorUserToMcmDelete(uuid);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Vínculo do Usuário com o MCM excluído com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao excluir o Vínculo do Usuário com o MCM via integrador',
            };
        }
    }
    async IntegratorTransactionQTD(payload) {
        try {
            const users = await this.service.IntegratorTransactionQTD(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta QTD de Transações com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar QTD de Transações via integrador',
            };
        }
    }
    async IntegratorTransactions(payload) {
        try {
            const users = await this.service.IntegradorTransactions(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Consulta Transações com sucesso',
                payload: users,
            };
        }
        catch (error) {
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error instanceof Error ? error.message : 'Erro ao consultar Transações via integrador',
            };
        }
    }
    async IntegratorTransactionRenew(payload) {
        try {
            const users = await this.service.IntegradorTransactionRenew(payload);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: 'Transação Renovada com sucesso',
                payload: users,
            };
        }
        catch (error) {
            let errorMessage = 'Erro ao renovar a Transação via integrador';
            if (error?.response?.message) {
                errorMessage = Array.isArray(error.response.message)
                    ? error.response.message.join(', ')
                    : error.response.message;
            }
            else if (error instanceof Error) {
                errorMessage = error.message;
            }
            const errorCode = error?.status || error?.response?.statusCode || message_bus_response_interface_1.MessageBusResponseCode.Error;
            return {
                code: errorCode,
                message: errorMessage,
                payload: error?.response || null,
            };
        }
    }
};
exports.BusIntegratorController = BusIntegratorController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserInsert }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserInsert", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserUpdate", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorPendingTransaction }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorTransactionPending", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorTransactionDelete", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUpdate", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserQTD }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserQTD", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserSearch }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserSearch", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserDelete", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorDelete", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorAddUserToMCM }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorAddUserToMCM", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUpdateUserToMCM }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUpdateUserToMCM", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorMCMSearch }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorMCMSearch", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorGetStatus }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorGetStatus", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserToMcmDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorUserToMcmDelete", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionQTD }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorTransactionQTD", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransaction }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorTransactions", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionRenew }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusIntegratorController.prototype, "IntegratorTransactionRenew", null);
exports.BusIntegratorController = BusIntegratorController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [integrator_service_1.IntegratorService])
], BusIntegratorController);
//# sourceMappingURL=bus-integrator.controller.js.map