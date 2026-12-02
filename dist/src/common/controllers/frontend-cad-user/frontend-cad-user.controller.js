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
exports.FrontendCadUserController = void 0;
const common_1 = require("@nestjs/common");
const frontend_cad_user_service_1 = require("../../services/delphi/user/frontend-cad-user.service");
const frontend_cad_user_dto_1 = require("./type/frontend-cad-user.dto");
const swagger_1 = require("@nestjs/swagger");
let FrontendCadUserController = class FrontendCadUserController {
    constructor(usuariosService) {
        this.usuariosService = usuariosService;
    }
    findAll(query) {
        return this.usuariosService.findAll(query);
    }
    listMcmsAtivos() {
        return this.usuariosService.listMcmsAtivos();
    }
    getComplementosConfigMcm(idMcm) {
        return this.usuariosService.getComplementosConfigMcm(idMcm);
    }
    listStatusUsuario() {
        return this.usuariosService.listStatusUsuario();
    }
    findOne(id) {
        return this.usuariosService.findOne(id);
    }
    create(dto) {
        return this.usuariosService.create(dto);
    }
    update(id, dto) {
        return this.usuariosService.update(id, dto);
    }
};
exports.FrontendCadUserController = FrontendCadUserController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [frontend_cad_user_dto_1.FilterUsuarioDto]),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('lookups/mcms'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "listMcmsAtivos", null);
__decorate([
    (0, common_1.Get)('lookups/mcms/:idMcm/complementos'),
    __param(0, (0, common_1.Param)('idMcm', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "getComplementosConfigMcm", null);
__decorate([
    (0, common_1.Get)('lookups/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "listStatusUsuario", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [frontend_cad_user_dto_1.CreateUsuarioDto]),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, frontend_cad_user_dto_1.UpdateUsuarioDto]),
    __metadata("design:returntype", void 0)
], FrontendCadUserController.prototype, "update", null);
exports.FrontendCadUserController = FrontendCadUserController = __decorate([
    (0, swagger_1.ApiTags)("Cadastro dos Destinatários legado"),
    (0, common_1.Controller)({ path: 'usuarios', version: '1' }),
    __metadata("design:paramtypes", [frontend_cad_user_service_1.FrontendCadUserService])
], FrontendCadUserController);
//# sourceMappingURL=frontend-cad-user.controller.js.map