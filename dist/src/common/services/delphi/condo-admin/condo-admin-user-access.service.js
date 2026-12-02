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
var CondoAdminUserAccessService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminUserAccessService = exports.CondoAdminUserConflictError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_user_block_service_1 = require("../app-bff/app-bff-user-block.service");
const app_bff_pending_service_1 = require("../app-bff/app-bff-pending.service");
const condo_admin_user_query_service_1 = require("./condo-admin-user-query.service");
const condo_admin_user_catalog_1 = require("./condo-admin-user.catalog");
class CondoAdminUserConflictError extends Error {
}
exports.CondoAdminUserConflictError = CondoAdminUserConflictError;
let CondoAdminUserAccessService = CondoAdminUserAccessService_1 = class CondoAdminUserAccessService {
    constructor(dataSource, query, blocker, pending) {
        this.dataSource = dataSource;
        this.query = query;
        this.blocker = blocker;
        this.pending = pending;
    }
    async setBlocked(uuid, condoId, blocked, scopedCondoIds) {
        const condo = await this.findCondo(condoId, scopedCondoIds);
        const user = await this.query.findByUuid(uuid, [condo.uuidInstall]);
        const saved = await this.blocker.save(user.idUsuario, blocked, undefined, true);
        if (!saved)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Usuário não localizado');
    }
    async listPending(condoId, scopedCondoIds) {
        const condo = await this.findCondo(condoId, scopedCondoIds);
        return (await this.pendingOf(condo)).map(({ items: _, ...user }) => user);
    }
    async decide(condoId, uuid, approve, scopedCondoIds) {
        const condo = await this.findCondo(condoId, scopedCondoIds);
        const user = await this.query.findByUuid(uuid, [condo.uuidInstall]);
        const entry = (await this.pendingOf(condo)).find((pending) => pending.legacyCode === user.idUsuario);
        if (!entry)
            throw new CondoAdminUserConflictError('O usuário não está aguardando aprovação neste condomínio');
        const decided = await this.pending.decide(entry.items, approve, 0);
        if (!decided)
            throw new CondoAdminUserConflictError('O usuário não está aguardando aprovação neste condomínio');
        return { id: user.uuidUsuario, approved: approve, decided };
    }
    async pendingOf(condo) {
        if (!condo.idSite)
            return [];
        const items = await this.pending.list(condo.idSite);
        const idUsuarios = [...new Set(items.map((item) => Number(item.userId)).filter(Boolean))];
        if (!idUsuarios.length)
            return [];
        const links = await this.dataSource.query(`
                SELECT U.IDUSUARIO idUsuario, LOWER(CONVERT(VARCHAR(36), U.UUIDUSUARIO)) uuidUsuario,
                       U.DTUPDATE updatedAt, M.IDMCM idMcm, GU.STUSUARIO state
                FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO )
                    JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                    JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
                WHERE M.IDINSTALL = @0 AND GU.STUSUARIO IN ( @1, @2 )
                  AND U.IDUSUARIO IN ( ${idUsuarios.join(', ')} )
            `, [
            condo.idInstall,
            CondoAdminUserAccessService_1.BLOQUEADO,
            CondoAdminUserAccessService_1.AGUARDANDO,
        ]) ?? [];
        const byUser = new Map();
        for (const item of items) {
            const idUsuario = Number(item.userId);
            const own = links.filter((link) => Number(link.idUsuario) === idUsuario && Number(link.idMcm) === Number(item.mcmRef));
            if (!own.length)
                continue;
            const state = own.some((link) => Number(link.state) === CondoAdminUserAccessService_1.AGUARDANDO)
                ? CondoAdminUserAccessService_1.AGUARDANDO
                : CondoAdminUserAccessService_1.BLOQUEADO;
            const entry = byUser.get(idUsuario);
            if (entry) {
                entry.items.push({ userId: item.userId, mcmRef: item.mcmRef });
                if (item.complement && !entry.unit.split(' / ').includes(item.complement))
                    entry.unit = entry.unit ? `${entry.unit} / ${item.complement}` : item.complement;
                if (state === CondoAdminUserAccessService_1.AGUARDANDO) {
                    entry.state = state;
                    entry.stateLabel = condo_admin_user_catalog_1.USER_LINK_STATE_LABELS[String(state)] ?? null;
                }
                continue;
            }
            byUser.set(idUsuario, {
                id: own[0].uuidUsuario,
                legacyCode: idUsuario,
                name: item.name,
                phone: item.phone,
                unit: item.complement ?? '',
                state,
                stateLabel: condo_admin_user_catalog_1.USER_LINK_STATE_LABELS[String(state)] ?? null,
                updatedAt: own[0].updatedAt,
                items: [{ userId: item.userId, mcmRef: item.mcmRef }],
            });
        }
        return [...byUser.values()];
    }
    async findCondo(condoId, scopedCondoIds) {
        const uuid = String(condoId ?? '').toLowerCase();
        if (scopedCondoIds && !scopedCondoIds.some((id) => String(id).toLowerCase() === uuid))
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Condomínio não localizado');
        const [row] = await this.dataSource.query(`
            SELECT I.IDINSTALL, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall, I.IDSITE
            FROM MLINSTALL I WITH(NOLOCK)
            WHERE LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) = @0
        `, [uuid]) ?? [];
        if (!row)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Condomínio não localizado');
        return { idInstall: Number(row.IDINSTALL), uuidInstall: row.uuidInstall, idSite: String(row.IDSITE ?? '') };
    }
};
exports.CondoAdminUserAccessService = CondoAdminUserAccessService;
CondoAdminUserAccessService.BLOQUEADO = 3;
CondoAdminUserAccessService.AGUARDANDO = 4;
exports.CondoAdminUserAccessService = CondoAdminUserAccessService = CondoAdminUserAccessService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        condo_admin_user_query_service_1.CondoAdminUserQueryService,
        app_bff_user_block_service_1.AppBffUserBlockService,
        app_bff_pending_service_1.AppBffPendingService])
], CondoAdminUserAccessService);
//# sourceMappingURL=condo-admin-user-access.service.js.map