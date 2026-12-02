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
var Bus027IntegratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bus027IntegratorService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let Bus027IntegratorService = Bus027IntegratorService_1 = class Bus027IntegratorService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(Bus027IntegratorService_1.name);
    }
    async IntegratorUserInsert(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserInsert }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao criar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUserUpdate(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserUpdate }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorTransactionPending(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorPendingTransaction }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar transação pendente via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorTransactionDelete(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionDelete }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao excluir transação via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUpdate(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUpdate }, data).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar o integrador via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUserQTD(typeSearch, search) {
        try {
            const payload = { typeSearch, search };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserQTD }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao pesquisar a quantidade de usuários via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUserSearch(typeSearch, search, offset, qtd) {
        try {
            const payload = { search, typeSearch, offset, qtd };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserSearch }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUserDelete(uuid) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserDelete }, uuid).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao excluir o usuário via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorDelete(uuid) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorDelete }, uuid).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao excluir o integradorvia integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorAddUserToMCM(payload) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorAddUserToMCM }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao vincular o Usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUpdateUserToMCM(payload) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUpdateUserToMCM }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao atualizar vinculo do Usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorMCMSearch(typeSearch, search) {
        try {
            const payload = { typeSearch, search };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorMCMSearch }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorGetStatus(uuidMcm) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorGetStatus }, uuidMcm).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar Status do MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorUserToMcmDelete(uuid) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorUserToMcmDelete }, uuid).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao excluir vínculo do usuário ao MCM via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorTransactionQTD(body) {
        try {
            const parsedBody = body ? JSON.parse(body) : {};
            const payload = {
                ...parsedBody
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionQTD }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar quantidade de Transações via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegratorTransactions(body, offset, limit) {
        try {
            const parsedBody = body ? JSON.parse(body) : {};
            const payload = {
                ...parsedBody,
                OFFSET: offset,
                LIMIT: limit
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransaction }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao buscar Transações via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
    async IntegradorTransactionRenew(transaction, message) {
        try {
            const payload = {
                UUIDTRANSACAO: transaction,
                OBS: message
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.ews027_integratorTransactionRenew }, payload).pipe((0, rxjs_1.timeout)(40000)));
            return response;
        }
        catch (error) {
            let errorMsg = 'Falha ao renovar a Transação via integrador';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
};
exports.Bus027IntegratorService = Bus027IntegratorService;
exports.Bus027IntegratorService = Bus027IntegratorService = Bus027IntegratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], Bus027IntegratorService);
//# sourceMappingURL=bus-integrator.service.js.map