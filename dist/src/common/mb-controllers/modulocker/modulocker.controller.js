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
exports.BusModulockerController = void 0;
const legacy_condo_types_1 = require("../../../components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const modulocker_service_1 = require("../../services/delphi/modulocker/modulocker.service");
const microservices_1 = require("@nestjs/microservices");
const common_1 = require("@nestjs/common");
const modulocker_update_dto_1 = require("../../controllers/modulocker/types/modulocker-update.dto");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
let BusModulockerController = class BusModulockerController {
    constructor(modulockerService) {
        this.modulockerService = modulockerService;
    }
    async handleListModulocker(data) {
        try {
            return await this.modulockerService.list({
                where: data?.where,
                skip: data.offset,
                take: data.limit,
            });
        }
        catch (error) {
        }
    }
    async handleSizeModulocker(data) {
        try {
            return await this.modulockerService.count({
                where: data?.where,
                skip: data.offset,
                take: data.limit
            });
        }
        catch (error) {
        }
    }
    async handleUpdateModulocker(data) {
        try {
            const mod = await this.modulockerService.updateModulockerCondoInfo({
                id: data.uuidMcm,
                description: data.descriptionMcm,
                validityMinutes: data.validityMinutes
            });
            return mod;
        }
        catch (error) {
        }
    }
    async handleAddressByCondo(data) {
        try {
            const mls = await this.modulockerService.findByCondoId(data.condoId);
            if (mls.length > 0) {
                const mcm = mls[0];
                const cepFormatado = mcm.endereco.cep?.toString().padStart(8, '0').replace(/(\d{5})(\d{3})/, '$1-$2') ?? '';
                let address = `${mcm.endereco.logradouro}, ${mcm.endereco.numero} - ${mcm.endereco.cidade.dsCidade} - ${mcm.endereco.cidade.uf.dsUf}, ${cepFormatado}`;
                return {
                    address: address
                };
            }
            else {
                return {
                    address: ''
                };
            }
        }
        catch (error) {
        }
    }
    async handleInsertModulockers(data) {
        common_1.Logger.debug(`Insert Modulocker Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Modulocker criado"
        };
        try {
            const modulocker = await this.modulockerService.insertModulockerCondoInfo(data);
            response.payload = modulocker;
            common_1.Logger.debug(`Insert Modulocker Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Insert Modulocker Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Modulocker';
            return response;
        }
    }
    async handlePatchModulocker(data) {
        common_1.Logger.debug(`Update Modulocker Payload -> ${JSON.stringify(data)}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            const modulocker = await this.modulockerService.patchModulockerCondoInfo(data);
            response.payload = modulocker;
            common_1.Logger.debug(`Update Modulocker Response -> ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Update Modulocker Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Modulocker';
            return response;
        }
    }
    async DeleteModulocker(uuidMcm) {
        common_1.Logger.debug(`Delete Modulocker Payload -> uuidMcm: ${uuidMcm}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            await this.modulockerService.deleteModulocker(uuidMcm);
            common_1.Logger.debug(`Delete Modulocker Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Delete Modulocker Error -> uuidMcm: ${uuidMcm} | Detalhe: ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Modulocker';
            return response;
        }
    }
    async processKeepAlive(snMcm) {
        common_1.Logger.debug(`KeepAlive Modulocker Payload -> snMcm: ${snMcm}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            let qrcode = await this.modulockerService.processKeepAlive(snMcm);
            if (!qrcode) {
                response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
                common_1.Logger.debug(`KeepAlive Modulocker Response: ${JSON.stringify(response)}`);
                return response;
            }
            response.payload = {
                qrcode: qrcode
            };
            common_1.Logger.debug(`KeepAlive Modulocker Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`KeepAlive Modulocker Error -> ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao realizar KeepAlive do Modulocker';
            return response;
        }
    }
    async importModulockerCondo(uuidInstall) {
        common_1.Logger.debug(`Importa Modulocker Payload -> uuidInstall: ${uuidInstall}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            await this.modulockerService.importModulockerCondo(uuidInstall);
            common_1.Logger.debug(`Importa Modulocker Response: ${JSON.stringify(response)}`);
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            common_1.Logger.error(`Importa Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Modulocker';
            return response;
        }
    }
};
exports.BusModulockerController = BusModulockerController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.modulockerInfo }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [legacy_condo_types_1.LegacyCondoFilter]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handleListModulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.modulockerSize }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [legacy_condo_types_1.LegacyCondoFilter]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handleSizeModulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.modulockerUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handleUpdateModulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.modulockerAddressByCondo }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handleAddressByCondo", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_modulockerCreate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handleInsertModulockers", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_modulockerUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [modulocker_update_dto_1.ModulockerPatchDTO]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "handlePatchModulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_modulockerDelete }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "DeleteModulocker", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_modulockerKeepAlive }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "processKeepAlive", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_modulockerImport }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusModulockerController.prototype, "importModulockerCondo", null);
exports.BusModulockerController = BusModulockerController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [modulocker_service_1.ModulockerService])
], BusModulockerController);
//# sourceMappingURL=modulocker.controller.js.map