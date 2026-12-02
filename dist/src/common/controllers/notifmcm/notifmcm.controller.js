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
exports.NotifMcmController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const notifMcm_service_1 = require("../../services/delphi/notifMcm/notifMcm.service");
const notifmcm_dto_1 = require("./types/notifmcm.dto");
let NotifMcmController = class NotifMcmController {
    constructor(notifMcmService) {
        this.notifMcmService = notifMcmService;
    }
    async insertNotifMcm(dto) {
        try {
            const notifMcm = await this.notifMcmService.insertNotifMcm(dto);
            return notifMcm;
        }
        catch (error) {
            throw new common_1.HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }
};
exports.NotifMcmController = NotifMcmController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: "Inserir evento do Modulocker",
        description: "Realiza a inclusão do evento do Modulocker.",
    }),
    (0, swagger_1.ApiBody)({
        type: [notifmcm_dto_1.NotifMcmInsertDTO],
        description: "Lista de evento do Modulocker para inclusão",
    }),
    (0, swagger_1.ApiCreatedResponse)({
        description: "Evento do Modulocker inseridos com sucesso.",
    }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: "Erro ao processar inclusão.",
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notifmcm_dto_1.NotifMcmInsertDTO]),
    __metadata("design:returntype", Promise)
], NotifMcmController.prototype, "insertNotifMcm", null);
exports.NotifMcmController = NotifMcmController = __decorate([
    (0, common_1.Controller)({
        path: "notifmcm",
        version: '1'
    }),
    __metadata("design:paramtypes", [notifMcm_service_1.NotifMcmService])
], NotifMcmController);
//# sourceMappingURL=notifmcm.controller.js.map