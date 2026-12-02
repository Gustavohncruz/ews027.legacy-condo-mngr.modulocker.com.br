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
var CondoAdminModulockerUsersSendService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminModulockerUsersSendService = exports.CondoAdminModulockerRefusedError = exports.CondoAdminModulockerNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
class CondoAdminModulockerNotFoundError extends Error {
}
exports.CondoAdminModulockerNotFoundError = CondoAdminModulockerNotFoundError;
class CondoAdminModulockerRefusedError extends Error {
}
exports.CondoAdminModulockerRefusedError = CondoAdminModulockerRefusedError;
let CondoAdminModulockerUsersSendService = CondoAdminModulockerUsersSendService_1 = class CondoAdminModulockerUsersSendService {
    constructor(dataSource, dispatch) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
    }
    async send(uuidMcm, scopedCondoIds) {
        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        if ((mcm.IP ?? CondoAdminModulockerUsersSendService_1.NO_IP) === CondoAdminModulockerUsersSendService_1.NO_IP
            || Number(mcm.STMCM ?? 0) !== 0)
            throw new CondoAdminModulockerRefusedError('Modulocker desativado ou sem IP');
        const [admin] = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = @0 )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 1 AND MD.IDMCM = @0
        `, [Number(mcm.IDMCM)]) ?? [];
        if (!admin)
            throw new CondoAdminModulockerRefusedError('Não foi localizado nenhum usuário ADM');
        await this.dataSource.transaction((tx) => this.dispatch.enqueue(tx, 'users', { idUsuario: Number(admin.IDUSUARIO), idMcm: Number(mcm.IDMCM) }, CondoAdminModulockerUsersSendService_1.TASK_NOTE));
        return this.view(mcm);
    }
    async status(uuidMcm, scopedCondoIds) {
        return this.view(await this.findModulocker(uuidMcm, scopedCondoIds));
    }
    async view(mcm) {
        const idMcm = Number(mcm.IDMCM);
        const [status] = await this.dispatch.statusOf('users', { idMcm }, [idMcm]);
        return {
            modulockerId: mcm.uuidMcm,
            mlSN: mcm.SNMCM ?? '',
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }
    async findModulocker(uuidMcm, scopedCondoIds) {
        if (scopedCondoIds?.length === 0)
            throw new CondoAdminModulockerNotFoundError('Modulocker não localizado');
        const params = [String(uuidMcm ?? '').toLowerCase()];
        let scope = '1 = 1';
        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }
        const [row] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.IP, M.STMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) = @0 AND ${scope}
        `, params) ?? [];
        if (!row)
            throw new CondoAdminModulockerNotFoundError('Modulocker não localizado');
        return row;
    }
};
exports.CondoAdminModulockerUsersSendService = CondoAdminModulockerUsersSendService;
CondoAdminModulockerUsersSendService.TASK_NOTE = 'ews027 condoAdminUsersSend';
CondoAdminModulockerUsersSendService.NO_IP = '0.0.0.0';
exports.CondoAdminModulockerUsersSendService = CondoAdminModulockerUsersSendService = CondoAdminModulockerUsersSendService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService])
], CondoAdminModulockerUsersSendService);
//# sourceMappingURL=condo-admin-modulocker-users-send.service.js.map