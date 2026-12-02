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
var LegacyAppOnlyService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyAppOnlyService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../constants/database-con-names");
const appError_1 = require("../../exceptions/appError");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
let LegacyAppOnlyService = LegacyAppOnlyService_1 = class LegacyAppOnlyService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(LegacyAppOnlyService_1.name);
        this.usersOfInstallPredicate = `
        MLUSUARIO.IDUSUARIO IN (
            SELECT USEN.IDUSUARIO
            FROM MLUSUARIO_MLENDERECO USEN
            JOIN MLMCM MCM ON MCM.IDMCM = USEN.IDMCM
            WHERE MCM.IDINSTALL = @0
            UNION
            SELECT GRUS.IDUSUARIO
            FROM MLGRUPOUSUARIO_MLUSUARIO GRUS
            JOIN MLGRUPOUSUARIO GU ON GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO
            JOIN MLUNIDADELOGICA UL ON UL.IDUNIDADELOGICA = GU.IDUNIDADELOGICA
            JOIN MLMODULE MD ON MD.IDMODULE = UL.IDMODULE
            JOIN MLMCM MCM ON MCM.IDMCM = MD.IDMCM
            WHERE MCM.IDINSTALL = @0
        )`;
    }
    async setAppOnly(request) {
        const uuidInstall = request?.uuidInstall;
        if (!uuidInstall)
            throw new appError_1.AppError('uuidInstall é obrigatório', 400);
        if (typeof request?.enabled !== 'boolean')
            throw new appError_1.AppError('enabled é obrigatório', 400);
        const managementNodeJs = request.enabled ? 1 : 0;
        const runner = this.dataSource.createQueryRunner();
        await runner.connect();
        await runner.startTransaction();
        try {
            const idInstall = await this.resolveIdInstall(runner, uuidInstall);
            const before = await this.readManagementFlags(runner, idInstall);
            await runner.query(`
                UPDATE MLMCM SET MANAGEMENTNODEJS = @0
                WHERE IDINSTALL = @1
            `, [managementNodeJs, idInstall]);
            const after = await this.readManagementFlags(runner, idInstall);
            const users = request.enabled ? null : await this.clearUserManagementFlags(runner, idInstall);
            await runner.commitTransaction();
            return {
                code: message_bus_response_interface_1.MessageBusResponseCode.Ok,
                message: `MLMCM.MANAGEMENTNODEJS = ${managementNodeJs} aplicado a ${after.length} Modulocker(s) do install ${uuidInstall}`,
                payload: {
                    uuidInstall,
                    enabled: request.enabled,
                    mcms: this.mergeAudit(before, after),
                    ...(users ? { users } : {}),
                },
            };
        }
        catch (error) {
            await runner.rollbackTransaction();
            this.logger.error(`Falha ao marcar apenas-aplicativo do install ${uuidInstall}: ${error?.message}`, error?.stack);
            throw error;
        }
        finally {
            await runner.release();
        }
    }
    async resolveIdInstall(runner, uuidInstall) {
        const [row] = await runner.query(`
            SELECT TOP 1 IDINSTALL idInstall
            FROM MLINSTALL WITH(NOLOCK)
            WHERE TRY_CONVERT(uniqueidentifier, UUIDINSTALL) = TRY_CONVERT(uniqueidentifier, @0)
        `, [uuidInstall]);
        if (!row)
            throw new appError_1.AppError(`Condomínio legado não encontrado para o UUIDINSTALL: ${uuidInstall}`, 404);
        return Number(row.idInstall);
    }
    async readManagementFlags(runner, idInstall) {
        return runner.query(`
            SELECT SNMCM snMcm, MANAGEMENTNODEJS managementNodeJs
            FROM MLMCM WITH(NOLOCK)
            WHERE IDINSTALL = @0
            ORDER BY SNMCM
        `, [idInstall]);
    }
    async clearUserManagementFlags(runner, idInstall) {
        const before = await this.countUserManagementFlags(runner, idInstall);
        await runner.query(`
            UPDATE MLUSUARIO SET MANAGEMENTNODEJS = 0
            WHERE ${this.usersOfInstallPredicate}
        `, [idInstall]);
        const after = await this.countUserManagementFlags(runner, idInstall);
        return { scoped: before.scoped, before: before.marked, after: after.marked };
    }
    async countUserManagementFlags(runner, idInstall) {
        const [row] = await runner.query(`
            SELECT
                COUNT(*) scoped,
                SUM(CASE WHEN ISNULL(MLUSUARIO.MANAGEMENTNODEJS, 0) <> 0 THEN 1 ELSE 0 END) marked
            FROM MLUSUARIO
            WHERE ${this.usersOfInstallPredicate}
        `, [idInstall]);
        return { scoped: Number(row?.scoped ?? 0), marked: Number(row?.marked ?? 0) };
    }
    mergeAudit(before, after) {
        const afterBySn = new Map(after.map((row) => [row.snMcm, row.managementNodeJs]));
        return before.map((row) => ({
            snMcm: row.snMcm,
            before: row.managementNodeJs,
            after: afterBySn.get(row.snMcm),
        }));
    }
};
exports.LegacyAppOnlyService = LegacyAppOnlyService;
exports.LegacyAppOnlyService = LegacyAppOnlyService = LegacyAppOnlyService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], LegacyAppOnlyService);
//# sourceMappingURL=legacy-app-only.service.js.map