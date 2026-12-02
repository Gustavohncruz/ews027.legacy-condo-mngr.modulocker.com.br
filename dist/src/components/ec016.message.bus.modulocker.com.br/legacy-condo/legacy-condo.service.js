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
exports.BusLegacyCondo = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const message_bus_services_1 = require("../message-bus-services");
const microservices_1 = require("@nestjs/microservices");
let BusLegacyCondo = class BusLegacyCondo {
    constructor(client) {
        this.client = client;
    }
    async getCondoInfo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacyInfo }, data).pipe((0, rxjs_1.timeout)(10000)));
            if (response && response?.info?.size > 0) {
                const condos = response.data.map((res) => {
                    return {
                        id: res.id,
                        site: res.site,
                        description: res.description,
                        validityMinutes: res.validityMinutes
                    };
                });
                return condos;
            }
            return;
        }
        catch (err) {
            common_1.Logger.error(`Falha ao obter os dados dos condomínios ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as informações sobre os condomínios`);
        }
    }
    async getCondoSize() {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacySize }, {}).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao obter a quantidade de condomínios cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de condomínios cadastradas no sistema`);
        }
    }
    async updateCondo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacyUpdate }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao obter a quantidade de condomínios cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de condomínios cadastradas no sistema`);
        }
    }
    async getModulockers(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.modulockerInfo }, data).pipe((0, rxjs_1.timeout)(10000)));
            if (response && response?.info?.size > 0) {
                return response.data;
            }
        }
        catch (err) {
            common_1.Logger.error(`Falha ao obter os dados dos condomínios ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as informações sobre os condomínios`);
        }
    }
    async getModulockerSize() {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.modulockerSize }, {}).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao obter a quantidade de modulockers cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de modulockers cadastradas no sistema`);
        }
    }
    async updateModulocker(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.modulockerUpdate }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao atualizar os dados do modulocker no sistema ` + JSON.stringify(error));
            throw new Error(`Falha atualizar os dados do modulocker no sistema`);
        }
    }
    async getAddressByCondo(data) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.modulockerAddressByCondo }, data).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao obter o endereço do modulocker no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter o endereço do modulocker no sistema`);
        }
    }
};
exports.BusLegacyCondo = BusLegacyCondo;
exports.BusLegacyCondo = BusLegacyCondo = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busEws027Client)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusLegacyCondo);
//# sourceMappingURL=legacy-condo.service.js.map