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
exports.BusModulockerService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const message_bus_services_1 = require("../../message-bus-services");
const rxjs_1 = require("rxjs");
let BusModulockerService = class BusModulockerService {
    constructor(client) {
        this.client = client;
    }
    async checkUseElginPayment(serialNumber) {
        try {
            const req = {
                serialNumber: serialNumber
            };
            const response = await (0, rxjs_1.firstValueFrom)(this.client.send({ cmd: message_bus_services_1.MessageBusServicesName.useElginPaymentCheck }, req).pipe((0, rxjs_1.timeout)(10000)));
            return response;
        }
        catch (error) {
            common_1.Logger.error(`Falha ao buscar  -> ` + JSON.stringify(error, undefined, 2));
            return;
        }
    }
};
exports.BusModulockerService = BusModulockerService;
exports.BusModulockerService = BusModulockerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(message_bus_services_1.MessageBusClients.busClient)),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], BusModulockerService);
//# sourceMappingURL=ss-modulocker.service.js.map