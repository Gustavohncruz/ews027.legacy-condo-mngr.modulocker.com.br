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
var BusLegacyImportController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusLegacyImportController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const legacy_import_reader_service_1 = require("../../services/legacy-import/legacy-import-reader.service");
const legacy_app_only_service_1 = require("../../services/legacy-import/legacy-app-only.service");
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const appError_1 = require("../../exceptions/appError");
let BusLegacyImportController = BusLegacyImportController_1 = class BusLegacyImportController {
    constructor(readerService, appOnlyService) {
        this.readerService = readerService;
        this.appOnlyService = appOnlyService;
        this.logger = new common_1.Logger(BusLegacyImportController_1.name);
    }
    async handleList(data) {
        try {
            return await this.readerService.listCondos(data);
        }
        catch (error) {
            this.logger.error(`Falha ao listar condomínios do legado: ${error?.message}`, error?.stack);
            throw error;
        }
    }
    async handleSnapshot(data) {
        try {
            return await this.readerService.buildSnapshot(data?.uuidInstall);
        }
        catch (error) {
            this.logger.error(`Falha ao montar o snapshot do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);
            throw error;
        }
    }
    async handleDeliveries(data) {
        try {
            return await this.readerService.readDeliveries(data);
        }
        catch (error) {
            this.logger.error(`Falha ao ler encomendas do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);
            throw error;
        }
    }
    async handleSetAppOnly(data) {
        try {
            return await this.appOnlyService.setAppOnly(data);
        }
        catch (error) {
            this.logger.error(`Falha ao marcar apenas-aplicativo do install ${data?.uuidInstall}: ${error?.message}`, error?.stack);
            return {
                code: error instanceof appError_1.AppError && error.statusCode === 404
                    ? message_bus_response_interface_1.MessageBusResponseCode.NotFound
                    : message_bus_response_interface_1.MessageBusResponseCode.Error,
                message: error?.message ?? 'Falha ao marcar apenas-aplicativo no legado',
            };
        }
    }
};
exports.BusLegacyImportController = BusLegacyImportController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportCondoList }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusLegacyImportController.prototype, "handleList", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportCondoSnapshot }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusLegacyImportController.prototype, "handleSnapshot", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportDeliveries }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusLegacyImportController.prototype, "handleDeliveries", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_legacyImportSetAppOnly }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusLegacyImportController.prototype, "handleSetAppOnly", null);
exports.BusLegacyImportController = BusLegacyImportController = BusLegacyImportController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [legacy_import_reader_service_1.LegacyImportReaderService,
        legacy_app_only_service_1.LegacyAppOnlyService])
], BusLegacyImportController);
//# sourceMappingURL=legacy-import.controller.js.map