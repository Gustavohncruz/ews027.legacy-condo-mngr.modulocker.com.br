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
exports.BusUserController = void 0;
const message_bus_services_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-services");
const microservices_1 = require("@nestjs/microservices");
const common_1 = require("@nestjs/common");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const user_service_1 = require("../../services/delphi/user/user.service");
const user_identity_service_1 = require("../../services/delphi/user/user-identity.service");
let BusUserController = class BusUserController {
    constructor(userService, userIdentityService) {
        this.userService = userService;
        this.userIdentityService = userIdentityService;
    }
    async handleEnsureByPhone(data) {
        try {
            const payload = await this.userIdentityService.ensureByPhone(data);
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: payload.reused ? 'Morador ja existia no legado' : 'Morador criado no legado',
                payload,
            };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Falha ao garantir o morador no legado';
            common_1.Logger.error(`Ensure by phone erro -> ${message}`);
            return { code: message_bus_response_interface_1.MessageBusResponseCode.Error, message };
        }
    }
    async handleInsertUser(data) {
        common_1.Logger.debug('Insert user payload -> ' + JSON.stringify(data, undefined, 2));
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Usuário criado"
        };
        try {
            const modulocker = await this.userService.insertUserCondo(data);
            response.payload = modulocker;
            common_1.Logger.debug('Insert user response -> ' + JSON.stringify(data, undefined, 2));
            return response;
        }
        catch (error) {
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Usuário';
            common_1.Logger.debug('Insert user erro -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
    }
    async handleUpdateUser(data) {
        common_1.Logger.debug('Update user payload -> ' + JSON.stringify(data, undefined, 2));
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: ""
        };
        try {
            const modulocker = await this.userService.updateUserCondo(data);
            response.payload = modulocker;
            common_1.Logger.debug('Update user response -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = `Falha ao editar Usuário: ${errorMessage}`;
            common_1.Logger.debug('Update user erro -> ' + JSON.stringify(response, undefined, 2));
            return response;
        }
    }
    async importUser(uuidInstall) {
        common_1.Logger.debug(`Import User Payload -> uuidInstall: ${uuidInstall}`);
        let response = {
            code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
            message: "Usuários importados"
        };
        try {
            await this.userService.importUser(uuidInstall);
            common_1.Logger.debug(`Import user uuidInstall: ${uuidInstall} response -> ${JSON.stringify(response, undefined, 2)}`);
            return response;
        }
        catch (error) {
            response.code = message_bus_response_interface_1.MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Usuários';
            common_1.Logger.debug(`Import user uuidInstall: ${uuidInstall} erro -> ${JSON.stringify(response, undefined, 2)}`);
            return response;
        }
    }
};
exports.BusUserController = BusUserController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userEnsureByPhone }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusUserController.prototype, "handleEnsureByPhone", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userInsert }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusUserController.prototype, "handleInsertUser", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userUpdate }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BusUserController.prototype, "handleUpdateUser", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: message_bus_services_1.MessageBusServicesName.ews027_userImport }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BusUserController.prototype, "importUser", null);
exports.BusUserController = BusUserController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        user_identity_service_1.UserIdentityService])
], BusUserController);
//# sourceMappingURL=user.controller.js.map