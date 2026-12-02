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
var AppBffAdminTicketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffAdminTicketService = exports.AdminTicketBoxError = exports.AdminTicketMcmError = exports.AdminTicketDeniedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
const cahta_ticket_service_1 = require("../../cahta-ticket/cahta-ticket.service");
const mcmparameters_constants_1 = require("../../../constants/mcmparameters.constants");
const admin_ticket_constants_1 = require("../../../constants/admin-ticket.constants");
class AdminTicketDeniedError extends Error {
}
exports.AdminTicketDeniedError = AdminTicketDeniedError;
class AdminTicketMcmError extends Error {
}
exports.AdminTicketMcmError = AdminTicketMcmError;
class AdminTicketBoxError extends Error {
}
exports.AdminTicketBoxError = AdminTicketBoxError;
let AppBffAdminTicketService = AppBffAdminTicketService_1 = class AppBffAdminTicketService {
    constructor(dataSource, tickets) {
        this.dataSource = dataSource;
        this.tickets = tickets;
        this.logger = new common_1.Logger(AppBffAdminTicketService_1.name);
    }
    async openMenu(idMcm, idUsuario) {
        const mcm = await this.modulockerOf(idMcm, idUsuario);
        const [linha] = await this.dataSource.query(`
            INSERT INTO MLOPENMENUADMIN ( IDUSUARIO, IDMCM ) VALUES ( @0, @1 );
            SELECT SCOPE_IDENTITY() AS IDOPENMENUADMIN
        `, [idUsuario, idMcm]) ?? [];
        const idOperacao = Number(linha?.IDOPENMENUADMIN ?? 0);
        const validade = await this.validityOf(idMcm, admin_ticket_constants_1.AdminTicketValidityKey.MANAGER_OPEN);
        const expiraEm = AppBffAdminTicketService_1.expiresAt(validade);
        const ticket = await this.issue({
            mcm,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_MENU,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: mcm.serial,
                expiresAt: expiraEm.wire,
                transaction: AppBffAdminTicketService_1.hash(idOperacao),
                admin: AppBffAdminTicketService_1.uuidSemChaves(mcm.uuidUsuario),
            },
        });
        await this.dataSource.query(`
            UPDATE MLOPENMENUADMIN SET QRCODE = @1, DHVALIDITY = @2 WHERE IDOPENMENUADMIN = @0
        `, [idOperacao, ticket, expiraEm.date]);
        this.logger.log(`Ticket de abertura emitido para o modulocker ${idMcm}`);
        return { ticket, descr: admin_ticket_constants_1.AdminTicketLabel.MANAGER_OPEN };
    }
    async inspectionOpenFromPlatform(idMcm, admin, tag, expiresIntervalHours) {
        const mcm = await this.modulockerById(idMcm);
        const expiraEm = AppBffAdminTicketService_1.expiresAt(expiresIntervalHours * 60);
        const ticket = await this.issue({
            mcm,
            command: admin_ticket_constants_1.AdminTicketCommand.INSPECTION_OPEN,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: mcm.serial,
                admin: AppBffAdminTicketService_1.uuidSemChaves(admin),
                tag,
                expiresAt: expiraEm.wire,
            },
        });
        this.logger.log(`Ticket de inspeção emitido para o modulocker ${idMcm}, box ${tag}`);
        return { ticket, serialNumber: mcm.serial, expiresAt: expiraEm.date };
    }
    async collect(idTransacao, idUsuario, tag) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_COLLECT,
            validityKey: admin_ticket_constants_1.AdminTicketValidityKey.COLLECT,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
        });
    }
    async collectFromPlatform(idTransacao, idUsuario, tag) {
        if (!tag)
            throw new AdminTicketBoxError('Box Invalido.');
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_COLLECT,
            validityKey: admin_ticket_constants_1.AdminTicketValidityKey.COLLECT,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
            semVinculoNoLegado: true,
        });
    }
    async addItemFromPlatform(idTransacao, idUsuario, tag) {
        if (!tag)
            throw new AdminTicketBoxError('Box Invalido.');
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_APPEND,
            validityKey: admin_ticket_constants_1.AdminTicketValidityKey.ADD_ITEM,
            table: 'MLTRANSACAO_ITEM',
            key: 'IDTRANSACAO_ITEM',
            extraColumn: 'STTRANSACAO_ITEM',
            extraValue: 0,
            semVinculoNoLegado: true,
        });
    }
    async addItem(idTransacao, idUsuario, tag) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_APPEND,
            validityKey: admin_ticket_constants_1.AdminTicketValidityKey.ADD_ITEM,
            table: 'MLTRANSACAO_ITEM',
            key: 'IDTRANSACAO_ITEM',
            extraColumn: 'STTRANSACAO_ITEM',
            extraValue: 0,
        });
    }
    async boxResolve(idTransacao, idUsuario, tag) {
        return this.forDelivery({
            idTransacao,
            idUsuario,
            tag,
            command: admin_ticket_constants_1.AdminTicketCommand.ADMIN_BOX_RESOLVE,
            validityKey: admin_ticket_constants_1.AdminTicketValidityKey.BOX_RESOLVE,
            table: 'MLCOLLECT',
            key: 'IDCOLLECT',
        });
    }
    async forDelivery(op) {
        const entrega = await this.deliveryOf(op.idTransacao, op.idUsuario, op.semVinculoNoLegado);
        const colunas = op.extraColumn
            ? `IDUSUARIO, IDMCM, IDBOX, IDTRANSACAO, ${op.extraColumn}`
            : 'IDUSUARIO, IDMCM, IDBOX, IDTRANSACAO';
        const valores = op.extraColumn ? '@0, @1, @2, @3, @4' : '@0, @1, @2, @3';
        const parametros = [op.idUsuario, entrega.idMcm, entrega.idBox, op.idTransacao];
        if (op.extraColumn)
            parametros.push(op.extraValue ?? 0);
        const [linha] = await this.dataSource.query(`
            INSERT INTO ${op.table} ( ${colunas} ) VALUES ( ${valores} );
            SELECT SCOPE_IDENTITY() AS ID
        `, parametros) ?? [];
        const idOperacao = Number(linha?.ID ?? 0);
        const validade = await this.validityOf(entrega.idMcm, op.validityKey);
        const expiraEm = AppBffAdminTicketService_1.expiresAt(validade);
        const ticket = await this.issue({
            mcm: entrega,
            command: op.command,
            expiresAt: expiraEm.date,
            doIt: {
                serialNumber: entrega.serial,
                expiresAt: expiraEm.wire,
                transaction: AppBffAdminTicketService_1.hash(op.idTransacao),
                box: op.tag,
            },
        });
        await this.dataSource.query(`
            UPDATE ${op.table} SET QRCODE = @1, DHVALIDITY = @2 WHERE ${op.key} = @0
        `, [idOperacao, ticket, expiraEm.date]);
        this.logger.log(`Ticket ${op.command} emitido para a entrega ${op.idTransacao}`);
        return {
            ticket,
            descr: op.command === admin_ticket_constants_1.AdminTicketCommand.ADMIN_COLLECT
                ? admin_ticket_constants_1.AdminTicketLabel.MANAGER_OPEN
                : admin_ticket_constants_1.AdminTicketLabel.EMERGENCY_BOX,
        };
    }
    async issue(op) {
        const inicio = new Date();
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
            accessCount: admin_ticket_constants_1.ADMIN_TICKET_ACCESS_COUNT,
            passwordTimeout: 50,
            passwordTryCount: 3,
            datetimeStart: inicio.toISOString(),
            datetimeEnd: op.expiresAt.toISOString(),
            dailyRestriction: admin_ticket_constants_1.ADMIN_TICKET_ALL_DAY_LONG,
            sessionTime: admin_ticket_constants_1.ADMIN_TICKET_SESSION_TIME,
            doItAddress: admin_ticket_constants_1.ADMIN_TICKET_DOIT_ADDRESS,
            doItType: op.command,
            doItContent: JSON.stringify(op.doIt),
            ack: 1,
            seq: 2,
            timeZone: op.mcm.timeZone,
        });
        return ticket;
    }
    async modulockerOf(idMcm, idUsuario) {
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.CONNID, M.SNMCM, F.GMT, U.UUIDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE M.IDMCM = @0 AND U.IDUSUARIO = @1
              AND ISNULL(GU.FLUSERADM, 0) = 1
              AND ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
        `, [idMcm, idUsuario]) ?? [];
        if (!row)
            throw new AdminTicketDeniedError('Nenhum registro encontrado.');
        if (!row.CONNID)
            throw new AdminTicketMcmError('Modulocker informado invalido.');
        return {
            connId: String(row.CONNID),
            serial: String(row.SNMCM ?? ''),
            timeZone: Number(row.GMT ?? 0),
            uuidUsuario: String(row.UUIDUSUARIO ?? ''),
        };
    }
    async deliveryOf(idTransacao, idUsuario, semVinculoNoLegado = false) {
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 L.IDMCM, L.IDBOX
            FROM MLLOCACAO L WITH(NOLOCK)
            WHERE L.IDTRANSACAO = @0
            ORDER BY L.IDLOCACAO DESC
        `, [idTransacao]) ?? [];
        if (!row)
            throw new AdminTicketDeniedError('Nenhum registro encontrado.');
        const idMcm = Number(row.IDMCM ?? 0);
        const mcm = semVinculoNoLegado
            ? await this.modulockerById(idMcm)
            : await this.modulockerOf(idMcm, Number(idUsuario));
        return { ...mcm, idMcm, idBox: Number(row.IDBOX ?? 0) };
    }
    async modulockerById(idMcm) {
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.CONNID, M.SNMCM, F.GMT
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];
        if (!row?.CONNID)
            throw new AdminTicketMcmError('Modulocker informado invalido.');
        return {
            connId: String(row.CONNID),
            serial: String(row.SNMCM ?? ''),
            timeZone: Number(row.GMT ?? 0),
            uuidUsuario: '',
        };
    }
    async validityOf(idMcm, chave) {
        const [row] = await this.dataSource.query(`SELECT VALOR FROM MLMCMPARAMETER WITH(NOLOCK) WHERE CHAVE = @1 AND IDMCM = @0`, [idMcm, chave]) ?? [];
        const valor = row?.VALOR ?? mcmparameters_constants_1.MCM_PARAM_DEFAULTS[chave];
        return Number(valor) || 0;
    }
    static expiresAt(minutos) {
        const fim = new Date(Date.now() + minutos * 60_000);
        return { wire: fim.toISOString(), date: fim };
    }
    static hash(valor) {
        return crypto.createHash('md5').update(String(valor)).digest('hex').toUpperCase();
    }
    static uuidSemChaves(uuid) {
        return uuid.replace(/^\{/, '').replace(/\}$/, '');
    }
    ticketUid() {
        const sorteado = crypto.randomInt(AppBffAdminTicketService_1.TICKET_UID_MAX);
        return sorteado.toString(16).toUpperCase().padStart(12, '0');
    }
};
exports.AppBffAdminTicketService = AppBffAdminTicketService;
AppBffAdminTicketService.TICKET_UID_MAX = Math.trunc(2147483647 / 4);
exports.AppBffAdminTicketService = AppBffAdminTicketService = AppBffAdminTicketService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        cahta_ticket_service_1.CahtaTicketService])
], AppBffAdminTicketService);
//# sourceMappingURL=app-bff-admin-ticket.service.js.map