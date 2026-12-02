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
var AppBffManagerTicketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffManagerTicketService = exports.ManagerTicketMcmError = exports.ManagerTicketDeniedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
const cahta_ticket_service_1 = require("../../cahta-ticket/cahta-ticket.service");
const admin_ticket_constants_1 = require("../../../constants/admin-ticket.constants");
class ManagerTicketDeniedError extends Error {
}
exports.ManagerTicketDeniedError = ManagerTicketDeniedError;
class ManagerTicketMcmError extends Error {
}
exports.ManagerTicketMcmError = ManagerTicketMcmError;
let AppBffManagerTicketService = AppBffManagerTicketService_1 = class AppBffManagerTicketService {
    constructor(dataSource, tickets) {
        this.dataSource = dataSource;
        this.tickets = tickets;
        this.logger = new common_1.Logger(AppBffManagerTicketService_1.name);
    }
    async issue(request) {
        const idMcm = Number(request?.idMcm);
        const idUsuario = Number(request?.idUsuario);
        if (!await this.isManager(idMcm, idUsuario))
            throw new ManagerTicketDeniedError('Nenhum registro encontrado.');
        const modulocker = await this.modulockerOf(idMcm);
        const start = new Date();
        const end = new Date(start);
        end.setFullYear(end.getFullYear() + AppBffManagerTicketService_1.VALIDITY_YEARS);
        const { ticket } = await this.tickets.generate({
            connID: admin_ticket_constants_1.CAHTA_QRCODE_CONN_ID,
            deviceSeed: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.seed,
            ticketUid: this.ticketUid(),
            deviceId: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.deviceId,
            userUid: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.userUid,
            secretMask: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.secretMask,
            appSeed: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.appSeed,
            phoneUid: admin_ticket_constants_1.ADMIN_TICKET_DEVICE.phoneUid,
            pwdHash: '',
            accessCount: AppBffManagerTicketService_1.ACCESS_COUNT,
            passwordTimeout: 50,
            passwordTryCount: 3,
            datetimeStart: start.toISOString(),
            datetimeEnd: end.toISOString(),
            dailyRestriction: admin_ticket_constants_1.ADMIN_TICKET_ALL_DAY_LONG,
            sessionTime: 0,
            doItAddress: admin_ticket_constants_1.ADMIN_TICKET_DOIT_ADDRESS,
            doItType: admin_ticket_constants_1.AdminTicketCommand.MANAGER_OPEN,
            doItContent: JSON.stringify({
                IDMCM: idMcm,
                IDUSUARIO: idUsuario,
                PROFILE: admin_ticket_constants_1.ADMIN_TICKET_MANAGER_PROFILE,
            }),
            ack: 1,
            seq: 2,
            timeZone: modulocker.timeZone,
        });
        this.logger.log(`Credencial de sindico emitida para o modulocker ${idMcm}`);
        return { ticket };
    }
    async isManager(idMcm, idUsuario) {
        const rows = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLOWNER O WITH(NOLOCK) ON ( GRUS.IDOWNER = O.IDOWNER )
                JOIN MLOWNER_MLUNIDADELOGICA OUL WITH(NOLOCK) ON ( OUL.IDOWNER = O.IDOWNER )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                    ON ( OUL.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.STUSUARIO <> 2
              AND GU.FLUSERADM = 1
              AND MD.IDMCM = @0
              AND U.IDUSUARIO = @1
        `, [idMcm, idUsuario]);
        return Boolean(rows?.length);
    }
    async modulockerOf(idMcm) {
        const [row] = await this.dataSource.query(`
            SELECT DISTINCT M.CONNID, F.GMT
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLMODULE ML WITH(NOLOCK) ON ( M.IDMCM = ML.IDMCM )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( ML.IDMODULE = UL.IDMODULE )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];
        if (!row?.CONNID)
            throw new ManagerTicketMcmError('Modulocker informado invalido.');
        return { connId: String(row.CONNID), timeZone: Number(row.GMT ?? 0) };
    }
    ticketUid() {
        const drawn = crypto.randomInt(AppBffManagerTicketService_1.TICKET_UID_MAX);
        return drawn.toString(16).toUpperCase().padStart(12, '0');
    }
};
exports.AppBffManagerTicketService = AppBffManagerTicketService;
AppBffManagerTicketService.VALIDITY_YEARS = 5;
AppBffManagerTicketService.ACCESS_COUNT = 99;
AppBffManagerTicketService.TICKET_UID_MAX = Math.trunc(2147483647 / 4);
exports.AppBffManagerTicketService = AppBffManagerTicketService = AppBffManagerTicketService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        cahta_ticket_service_1.CahtaTicketService])
], AppBffManagerTicketService);
//# sourceMappingURL=app-bff-manager-ticket.service.js.map