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
exports.BusLegacyDraftsettings = void 0;
const message_bus_services_1 = require("../message-bus-services");
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const microservices_1 = require("@nestjs/microservices");
let BusLegacyDraftsettings = class BusLegacyDraftsettings {
    constructor(client) {
        this.client = client;
    }
    async update(serialNumber, settings) {
        try {
            const request = {
                serialNumber: serialNumber,
                settings: {
                    ...settings
                }
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.updateOnLegay }, request).pipe((0, rxjs_1.timeout)(10000)));
            if (response?.status === 200)
                return true;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao atualizar os draftsettings de um modulocker legado -> ` + JSON.stringify(error));
        }
        return false;
    }
    async read(serialNumber) {
        try {
            const request = {
                serialNumber: serialNumber,
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.updateOnLegay }, { request }).pipe((0, rxjs_1.timeout)(10000)));
            if (response?.status === 200) {
                return {
                    serialNumber: serialNumber,
                    settings: response?.data ?? undefined
                };
            }
        }
        catch (error) {
            common_1.Logger.error(`Falha ao listas os draftsettings de um modulocker legado -> ` + JSON.stringify(error));
        }
        return;
    }
};
exports.BusLegacyDraftsettings = BusLegacyDraftsettings;
exports.BusLegacyDraftsettings = BusLegacyDraftsettings = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusLegacyDraftsettings);
//# sourceMappingURL=legacy-draft-settings.service.js.map