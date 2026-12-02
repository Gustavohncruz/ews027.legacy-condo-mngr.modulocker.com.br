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
var AppBffUserRemoveService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffUserRemoveService = exports.UserRemoveRequestError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_tracker_1 = require("../condo-admin/modulocker-dispatch-tracker");
class UserRemoveRequestError extends Error {
}
exports.UserRemoveRequestError = UserRemoveRequestError;
let AppBffUserRemoveService = AppBffUserRemoveService_1 = class AppBffUserRemoveService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffUserRemoveService_1.name);
    }
    async remove(request) {
        const idUsuario = Number(request?.userId);
        const mcms = (request?.mcmIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0);
        if (!idUsuario)
            throw new UserRemoveRequestError('Morador nao informado');
        if (!mcms.length)
            throw new UserRemoveRequestError('Modulocker nao informado');
        const idSindico = Number(request?.requesterId) || idUsuario;
        const alcancados = await this.dataSource.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDUSUARIOREST = @2, GU.IDREST = @3
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE M ON ( M.IDMODULE = UL.IDMODULE )
            WHERE M.IDMCM IN ( ${mcms.join(', ')} ) AND GU.IDUSUARIO = @0
        `, [
            idUsuario,
            AppBffUserRemoveService_1.REMOVIDO,
            idSindico,
            AppBffUserRemoveService_1.ORIGEM_REMOCAO,
        ]);
        await this.notifyModulocker(idUsuario);
        this.logger.log(`Morador ${idUsuario} removido de ${mcms.length} modulocker(s) por ${idSindico}`);
        return { alcancados: Array.isArray(alcancados) ? alcancados.length : mcms.length };
    }
    async notifyModulocker(idUsuario) {
        try {
            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffUserRemoveService_1.TASK_NOTIFY_USER,
                AppBffUserRemoveService_1.TASK_PENDING,
                idUsuario,
                AppBffUserRemoveService_1.TASK_NOTE,
            ]) ?? [];
            modulocker_dispatch_tracker_1.ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffUserRemoveService_1.TASK_NOTIFY_USER,
                idUsuario,
            });
        }
        catch (error) {
            this.logger.warn(`Remocao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`);
        }
    }
};
exports.AppBffUserRemoveService = AppBffUserRemoveService;
AppBffUserRemoveService.REMOVIDO = 2;
AppBffUserRemoveService.ORIGEM_REMOCAO = 2;
AppBffUserRemoveService.TASK_NOTIFY_USER = 1;
AppBffUserRemoveService.TASK_PENDING = 0;
AppBffUserRemoveService.TASK_NOTE = 'BFF AppBffUserRemoveService';
exports.AppBffUserRemoveService = AppBffUserRemoveService = AppBffUserRemoveService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffUserRemoveService);
//# sourceMappingURL=app-bff-user-remove.service.js.map