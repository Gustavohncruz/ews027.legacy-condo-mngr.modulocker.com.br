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
exports.TestSupportRecipientService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../constants/database-con-names");
const condo_admin_user_command_service_1 = require("../delphi/condo-admin/condo-admin-user-command.service");
const test_support_service_1 = require("./test-support.service");
let TestSupportRecipientService = class TestSupportRecipientService {
    constructor(dataSource, commands) {
        this.dataSource = dataSource;
        this.commands = commands;
    }
    async create(request) {
        const [mcm] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuid FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0
        `, [Number(request?.idMcm)]) ?? [];
        if (!mcm)
            throw new test_support_service_1.TestSupportNotFoundError('IDMCM nao existe no legado');
        const { id } = await this.commands.invite({ phone: request.phone, modulockerIds: [mcm.uuid] });
        await this.commands.update(id, { name: request.name });
        const [usuario] = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) = @0
        `, [id]);
        return { idUsuario: Number(usuario.IDUSUARIO) };
    }
};
exports.TestSupportRecipientService = TestSupportRecipientService;
exports.TestSupportRecipientService = TestSupportRecipientService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        condo_admin_user_command_service_1.CondoAdminUserCommandService])
], TestSupportRecipientService);
//# sourceMappingURL=test-support-recipient.service.js.map