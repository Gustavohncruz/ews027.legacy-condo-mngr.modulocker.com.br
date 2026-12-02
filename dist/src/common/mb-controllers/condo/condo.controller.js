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
exports.BusCondoController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const condo_update_dto_1 = require("../../controllers/condo/types/condo-update.dto");
const condo_legacy_service_1 = require("../../services/delphi/condo/condo-legacy.service");
const legacy_condo_types_1 = require("../../../components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
let BusCondoController = class BusCondoController {
    constructor(condoService) {
        this.condoService = condoService;
    }
    async handleGetCondoInfo(data) {
        try {
            const condos = await this.condoService.list({
                where: data.where,
                skip: data.offset,
                take: data.limit,
            });
            return condos;
        }
        catch (error) { }
    }
    async handleGetCondoSize(data) {
        try {
            const size = await this.condoService.count({
                where: data.where,
                skip: data.offset,
                take: data.limit,
            });
            return size;
        }
        catch (error) { }
    }
    async handleUpdateCondo(data) {
        try {
            const condo = await this.condoService.updateCondoInfo({
                id: data.id,
                description: data.description,
            });
            return condo;
        }
        catch (error) { }
    }
    async handleCreate(dto) {
        common_1.Logger.debug(`Insert Condomínio Payload -> ${JSON.stringify(dto)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Condomínio criado"
        };
        try {
            const condo = await this.condoService.insertCondoInfo(dto);
            response.payload = condo;
            common_1.Logger.debug(`Insert Condomínio Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Insert Condomínio Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Condomínio';
            return response;
        }
    }
    async DeleteCondo(uuidInstall) {
        common_1.Logger.debug(`Delete Condomínio Payload -> uuidInstall: ${uuidInstall}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            await this.condoService.deleteCondo(uuidInstall);
            common_1.Logger.debug(`Delete Condomínio Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Delete Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Condomínio';
            return response;
        }
    }
    async handleEdit(dto) {
        common_1.Logger.debug(`Update Condomínio Payload -> ${JSON.stringify(dto)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            const condo = await this.condoService.updateCondo(dto);
            response.payload = condo;
            common_1.Logger.debug(`Update Condomínio Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Update Condomínio Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Condomínio';
            return response;
        }
    }
    async importCondo(uuidInstall) {
        common_1.Logger.debug(`Importar Condomínio Payload -> uuidInstall: ${uuidInstall}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            await this.condoService.importCondo(uuidInstall);
            common_1.Logger.debug(`Importar Condomínio Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Importar Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Condomínio';
            return response;
        }
    }
};
exports.BusCondoController = BusCondoController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacyInfo }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [legacy_condo_types_1.LegacyCondoFilter]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "handleGetCondoInfo", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacySize }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [legacy_condo_types_1.LegacyCondoFilter]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "handleGetCondoSize", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.condoLegacyUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "handleUpdateCondo", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoCreate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [condo_update_dto_1.CondoInsertDTO]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "handleCreate", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "DeleteCondo", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [condo_update_dto_1.CondoUpdateDTO]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "handleEdit", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_condoImport }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusCondoController.prototype, "importCondo", null);
exports.BusCondoController = BusCondoController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [condo_legacy_service_1.CondoLegacyService])
], BusCondoController);
//# sourceMappingURL=condo.controller.js.map