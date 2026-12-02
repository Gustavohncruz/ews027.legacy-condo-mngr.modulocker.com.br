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
var AppBffUserBlockService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffUserBlockService = exports.UserBlockAdminError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_tracker_1 = require("../condo-admin/modulocker-dispatch-tracker");
class UserBlockAdminError extends Error {
}
exports.UserBlockAdminError = UserBlockAdminError;
let AppBffUserBlockService = AppBffUserBlockService_1 = class AppBffUserBlockService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffUserBlockService_1.name);
    }
    async save(idUsuario, blocked, decidedBy, adminVerified = false) {
        const rows = await this.dataSource.query(`SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!rows?.length)
            return false;
        const sindico = Number(decidedBy) || idUsuario;
        if (blocked) {
            await this.block(idUsuario, sindico);
        }
        else {
            await this.unblock(idUsuario, sindico, adminVerified);
        }
        await this.notifyModulocker(idUsuario);
        this.logger.log(`Morador ${idUsuario} ${blocked ? 'bloqueado' : 'desbloqueado'} por ${sindico}`);
        return true;
    }
    async block(idUsuario, sindico) {
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = @1, GUID = NULL, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0
        `, [
            idUsuario,
            AppBffUserBlockService_1.APP_BLOQUEADO,
            sindico,
            AppBffUserBlockService_1.ORIGEM_SINDICO,
        ]);
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET FLUSERADM = 0, STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0 AND STUSUARIO <> @4
        `, [
            idUsuario,
            AppBffUserBlockService_1.VINCULO_SUSPENSO,
            sindico,
            AppBffUserBlockService_1.ORIGEM_SINDICO,
            AppBffUserBlockService_1.VINCULO_REMOVIDO,
        ]);
    }
    async unblock(idUsuario, sindico, adminVerified) {
        if (!adminVerified)
            await this.assertAdmin(sindico);
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = CASE WHEN LEN(ISNULL(TOKEN, 'INTEGRADOR')) > 20 THEN 2 ELSE 1 END,
                GUID = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0
        `, [
            idUsuario,
            (0, crypto_1.randomUUID)().toUpperCase(),
            sindico,
            AppBffUserBlockService_1.ORIGEM_SINDICO,
        ]);
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0 AND STUSUARIO = @4
        `, [
            idUsuario,
            AppBffUserBlockService_1.VINCULO_ATIVO,
            sindico,
            AppBffUserBlockService_1.ORIGEM_SINDICO,
            AppBffUserBlockService_1.VINCULO_SUSPENSO,
        ]);
    }
    async assertAdmin(sindico) {
        if (!(await this.isActiveManager(sindico))) {
            throw new UserBlockAdminError('Nao foi localizado o usuario administrador informado.');
        }
    }
    async isActiveManager(sindico) {
        const linhas = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( U.IDUSUARIO = GU.IDUSUARIO )
            WHERE ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
              AND ISNULL(GU.FLUSERADM, 0) = 1
              AND U.IDUSUARIO = @0
        `, [sindico]);
        return !!linhas?.length;
    }
    async notifyModulocker(idUsuario) {
        try {
            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffUserBlockService_1.TASK_NOTIFY_USER,
                AppBffUserBlockService_1.TASK_PENDING,
                idUsuario,
                'BFF AppBffUserBlockService',
            ]) ?? [];
            modulocker_dispatch_tracker_1.ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffUserBlockService_1.TASK_NOTIFY_USER,
                idUsuario,
            });
        }
        catch (error) {
            this.logger.warn(`Decisao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`);
        }
    }
};
exports.AppBffUserBlockService = AppBffUserBlockService;
AppBffUserBlockService.APP_BLOQUEADO = 3;
AppBffUserBlockService.VINCULO_SUSPENSO = 3;
AppBffUserBlockService.VINCULO_ATIVO = 0;
AppBffUserBlockService.VINCULO_REMOVIDO = 2;
AppBffUserBlockService.ORIGEM_SINDICO = 2;
AppBffUserBlockService.TASK_NOTIFY_USER = 1;
AppBffUserBlockService.TASK_PENDING = 0;
exports.AppBffUserBlockService = AppBffUserBlockService = AppBffUserBlockService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffUserBlockService);
//# sourceMappingURL=app-bff-user-block.service.js.map