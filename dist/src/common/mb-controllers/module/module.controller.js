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
exports.BusModuleController = void 0;
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const microservices_1 = require("@nestjs/microservices");
const common_1 = require("@nestjs/common");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const module_service_1 = require("../../services/delphi/module/module.service");
let BusModuleController = class BusModuleController {
    constructor(moduleService) {
        this.moduleService = moduleService;
    }
    async InsertModule(data) {
        common_1.Logger.debug(`Insert Module Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Modulo criado"
        };
        try {
            const modulocker = await this.moduleService.insertModule(data);
            response.payload = modulocker;
            common_1.Logger.debug(`Insert Module Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Insert Module Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Modulocker';
            return response;
        }
    }
    async DeleteModule(uuidUnidadeLogica) {
        common_1.Logger.debug(`Delete Module Payload -> uuidUnidadeLogica: ${uuidUnidadeLogica}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            await this.moduleService.deleteModule(uuidUnidadeLogica);
            common_1.Logger.debug(`Delete Module Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Delete Modulocker Error -> uuidUnidadeLogica: ${uuidUnidadeLogica} | Detalhe: ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Module';
            return response;
        }
    }
};
exports.BusModuleController = BusModuleController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_moduleInsert }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusModuleController.prototype, "InsertModule", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_moduleDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusModuleController.prototype, "DeleteModule", null);
exports.BusModuleController = BusModuleController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [module_service_1.ModuleService])
], BusModuleController);
//# sourceMappingURL=module.controller.js.map