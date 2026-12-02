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
var UserIdentityService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserIdentityService = exports.UserIdentityInvalidError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const bus_resident_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service");
const message_bus_response_interface_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
class UserIdentityInvalidError extends Error {
}
exports.UserIdentityInvalidError = UserIdentityInvalidError;
let UserIdentityService = UserIdentityService_1 = class UserIdentityService {
    constructor(dataSource, bus034Resident) {
        this.dataSource = dataSource;
        this.bus034Resident = bus034Resident;
        this.logger = new common_1.Logger(UserIdentityService_1.name);
    }
    async ensureByPhone(request) {
        const digits = UserIdentityService_1.onlyDigits(request?.phone);
        if (!digits)
            throw new UserIdentityInvalidError('Telefone invalido');
        const existing = await this.findByPhone(digits, request?.idUsuario);
        const morador = existing ?? await this.create(digits, request?.uuidUsuario);
        if (existing)
            this.logger.log(`Identidade reaproveitada para o telefone ${digits}: IDUSUARIO ${morador.idUsuario}`);
        else
            this.logger.log(`Identidade criada para o telefone ${digits}: IDUSUARIO ${morador.idUsuario}`);
        const guid = await this.ensureGuid(morador.idUsuario, morador.guid, request?.guid);
        return { ...morador, guid, reused: !!existing };
    }
    async ensureGuid(idUsuario, atual, oferecida) {
        if (atual)
            return atual;
        if (!oferecida)
            return '';
        await this.dataSource.query(`
            UPDATE MLUSUARIO SET GUID = @0, IDREST = 2 WHERE IDUSUARIO = @1 AND ( GUID IS NULL OR GUID = '' )
        `, [oferecida, idUsuario]);
        this.logger.log(`Chave de dados adotada da plataforma nova para o IDUSUARIO ${idUsuario}`);
        return oferecida;
    }
    async accountOwnerOf(phone) {
        const digits = UserIdentityService_1.onlyDigits(phone);
        if (!digits)
            return 0;
        try {
            const response = await this.bus034Resident.accountByPhone({ phone: digits });
            if (response?.code !== message_bus_response_interface_1.MessageBusResponseCode.Ok)
                return 0;
            return Number(response.payload?.mlUsuarioIdx) || 0;
        }
        catch (error) {
            this.logger.warn(`Conta do telefone ${digits} indisponivel na plataforma nova; vale a linha mais nova: ${error?.message}`);
            return 0;
        }
    }
    async findByPhone(phone, idDaConta) {
        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO, UUIDUSUARIO, GUID FROM MLUSUARIO
            WHERE TELEFONE = @0
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, Number(idDaConta) || 0]);
        if (!rows?.length)
            return undefined;
        return {
            idUsuario: Number(rows[0].IDUSUARIO),
            uuidUsuario: String(rows[0].UUIDUSUARIO ?? ''),
            guid: String(rows[0].GUID ?? ''),
        };
    }
    async create(phone, uuidOferecido) {
        const inserted = uuidOferecido
            ? await this.dataSource.query(`
                INSERT INTO MLUSUARIO ( TELEFONE, IDREST, UUIDUSUARIO )
                VALUES ( @0, 2, @1 );
                SELECT SCOPE_IDENTITY() AS ID;
            `, [phone, uuidOferecido])
            : await this.dataSource.query(`
                INSERT INTO MLUSUARIO ( TELEFONE, IDREST )
                VALUES ( @0, 2 );
                SELECT SCOPE_IDENTITY() AS ID;
            `, [phone]);
        const idUsuario = Number(inserted?.[0]?.ID);
        if (!idUsuario)
            throw new Error('Erro na gravacao do usuario');
        const rows = await this.dataSource.query(`
            SELECT UUIDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0
        `, [idUsuario]);
        return { idUsuario, uuidUsuario: String(rows?.[0]?.UUIDUSUARIO ?? ''), guid: '' };
    }
    static onlyDigits(phone) {
        return (phone ?? '').replace(/\D/g, '');
    }
};
exports.UserIdentityService = UserIdentityService;
exports.UserIdentityService = UserIdentityService = UserIdentityService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        bus_resident_service_1.Bus034ResidentService])
], UserIdentityService);
//# sourceMappingURL=user-identity.service.js.map