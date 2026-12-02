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
exports.CondoAdminUserQueryService = exports.CondoAdminUserNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_filter_1 = require("../legacy-filter/legacy-filter");
const condo_admin_user_catalog_1 = require("./condo-admin-user.catalog");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
class CondoAdminUserNotFoundError extends Error {
}
exports.CondoAdminUserNotFoundError = CondoAdminUserNotFoundError;
let CondoAdminUserQueryService = class CondoAdminUserQueryService {
    constructor(dataSource, dispatch) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
    }
    describeFilters() {
        return {
            ...condo_admin_user_catalog_1.condoAdminUserCatalog.describe(),
            defaultOrder: condo_admin_user_catalog_1.CONDO_ADMIN_USER_DEFAULT_ORDER,
        };
    }
    async search(request, scopedCondoIds) {
        const params = new legacy_filter_1.LegacySqlParams();
        const limit = condo_admin_user_catalog_1.condoAdminUserCatalog.limitOf(request);
        const offset = condo_admin_user_catalog_1.condoAdminUserCatalog.offsetOf(request);
        const where = [
            this.scopeClause(scopedCondoIds, params),
            condo_admin_user_catalog_1.condoAdminUserCatalog.where(request, params),
            this.textClause(request?.query, params),
        ].filter(Boolean).join(' AND ');
        const orderBy = condo_admin_user_catalog_1.condoAdminUserCatalog.orderBy(request?.order, condo_admin_user_catalog_1.CONDO_ADMIN_USER_DEFAULT_ORDER, condo_admin_user_catalog_1.CONDO_ADMIN_USER_TIEBREAK);
        if (scopedCondoIds?.length === 0)
            return { info: { total: 0, size: 0, offset, limit }, data: [] };
        const rows = await this.dataSource.query(`
            SELECT COUNT(*) OVER() total, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.*, LEFT(${condo_admin_user_catalog_1.USER_LINK_UNIT}, 400) unit
            FROM ${condo_admin_user_catalog_1.USER_LINK_SOURCE}
            WHERE ${where}
            ORDER BY ${orderBy}
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params.values) ?? [];
        const total = rows.length
            ? Number(rows[0].total)
            : offset > 0
                ? Number((await this.dataSource.query(`
                    SELECT COUNT(*) total FROM ${condo_admin_user_catalog_1.USER_LINK_SOURCE} WHERE ${where}
                `, params.values))[0]?.total ?? 0)
                : 0;
        return {
            info: { total, size: rows.length, offset, limit },
            data: rows.map((row) => ({
                id: row.uuidUsuario,
                legacyCode: Number(row.idUsuario),
                name: row.name ?? '',
                phone: row.phone ?? '',
                cpf: row.cpf ?? '',
                email: row.email ?? '',
                activated: Number(row.activated) === 1,
                updatedAt: row.updatedAt,
                condoId: row.uuidInstall,
                condoDescription: row.condoDescription ?? '',
                modulockerId: row.uuidMcm,
                mlSN: row.snMcm,
                mcmDescription: row.mcmDescription ?? '',
                unit: row.unit ?? '',
                state: Number(row.state),
                stateLabel: condo_admin_user_catalog_1.USER_LINK_STATE_LABELS[String(Number(row.state))] ?? null,
                admin: Number(row.admin) === 1,
            })),
        };
    }
    textClause(query, params) {
        const text = String(query ?? '').trim();
        if (!text)
            return null;
        const prefix = params.add(`${(0, legacy_filter_1.escapeLike)(text)}%`);
        const parts = [
            `${condo_admin_user_catalog_1.USER_LINK_ALIAS}.name LIKE ${prefix} ESCAPE '\\'`,
            `${condo_admin_user_catalog_1.USER_LINK_ALIAS}.phone LIKE ${prefix} ESCAPE '\\'`,
            `${condo_admin_user_catalog_1.USER_LINK_ALIAS}.cpf = ${params.add(text)}`,
            `${condo_admin_user_catalog_1.USER_LINK_UNIT} LIKE ${params.add(`%${(0, legacy_filter_1.escapeLike)(text)}%`)} ESCAPE '\\'`,
        ];
        const states = (0, legacy_filter_1.labelsMatching)(condo_admin_user_catalog_1.USER_LINK_STATE_LABELS, text);
        if (states.length)
            parts.push(`${condo_admin_user_catalog_1.USER_LINK_ALIAS}.state IN (${states.map((state) => params.add(Number(state))).join(', ')})`);
        return `(${parts.join(' OR ')})`;
    }
    async findDetailed(uuid, scopedCondoIds) {
        const user = await this.findByUuid(uuid, scopedCondoIds);
        const idMcms = user.links.map((link) => link.idMcm);
        const complements = await this.dataSource.query(`
            SELECT UE.IDMCM idMcm, LOWER(CONVERT(VARCHAR(36), C.UUIDCOMPLEMENTO)) uuidComplemento, C.IDTIPOCOMPLEMENTO idTipoComplemento,
                   T.DSCOMPLEMENTO kind, C.VLCOMPLEMENTO value
            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON ( T.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO = @0 AND UE.IDMCM IN ( ${idMcms.join(', ')} )
            ORDER BY UE.IDMCM, C.IDTIPOCOMPLEMENTO
        `, [user.idUsuario]);
        const sent = await this.dispatch.statusOf('users', { idUsuario: user.idUsuario }, idMcms);
        return {
            id: user.uuidUsuario,
            legacyCode: user.idUsuario,
            name: user.name ?? '',
            phone: user.phone ?? '',
            cpf: user.cpf ?? '',
            email: user.email ?? '',
            nickname: user.nickname ?? '',
            notes: user.notes ?? '',
            isHandicap: Number(user.isHandicap) === 1,
            receiveInCommonBoxes: Number(user.receiveInCommonBoxes) === 1,
            activated: Number(user.activated) === 1,
            updatedAt: user.updatedAt,
            modulockers: user.links.map((link) => ({
                modulockerId: link.uuidMcm,
                mlSN: link.snMcm,
                mcmDescription: link.mcmDescription ?? '',
                condoId: link.uuidInstall,
                condoDescription: link.condoDescription ?? '',
                state: Number(link.state),
                stateLabel: condo_admin_user_catalog_1.USER_LINK_STATE_LABELS[String(Number(link.state))] ?? null,
                admin: Number(link.admin) === 1,
                complements: complements
                    .filter((row) => Number(row.idMcm) === link.idMcm)
                    .map((row) => ({
                    id: row.uuidComplemento,
                    kind: row.kind ?? '',
                    value: row.value ?? '',
                })),
                sentToModulocker: this.sentView(sent.find((status) => status.idMcm === link.idMcm), Number(user.activated) === 1),
            })),
        };
    }
    async findByUuid(uuid, scopedCondoIds) {
        if (scopedCondoIds?.length === 0)
            throw new CondoAdminUserNotFoundError('Usuário não localizado');
        const params = new legacy_filter_1.LegacySqlParams();
        const byUuid = `${condo_admin_user_catalog_1.USER_LINK_ALIAS}.uuidUsuario = ${params.add(String(uuid ?? '').toLowerCase())}`;
        const scope = this.scopeClause(scopedCondoIds, params);
        const links = await this.dataSource.query(`
            SELECT ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.idUsuario, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.idMcm, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.uuidMcm, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.snMcm,
                   ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.mcmDescription, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.uuidInstall,
                   ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.condoDescription, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.state, ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.admin
            FROM ${condo_admin_user_catalog_1.USER_LINK_SOURCE}
            WHERE ${byUuid} AND ${scope}
            ORDER BY ${condo_admin_user_catalog_1.USER_LINK_ALIAS}.idMcm
        `, params.values);
        if (!links?.length)
            throw new CondoAdminUserNotFoundError('Usuário não localizado');
        const [user] = await this.dataSource.query(`
            SELECT IDUSUARIO idUsuario, LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) uuidUsuario, NMUSUARIO name, TELEFONE phone,
                   CPF cpf, EMAIL email, NICKNAME nickname, OBS notes,
                   FLCADEIRANTE isHandicap, FLRECEIVEINCOMMONBOXES receiveInCommonBoxes,
                   CASE WHEN ISNULL(TOKEN, '') = '' THEN 0 ELSE 1 END activated,
                   DTUPDATE updatedAt
            FROM MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0
        `, [Number(links[0].idUsuario)]);
        return {
            ...user,
            idUsuario: Number(user.idUsuario),
            links: links.map(({ idUsuario: _, ...link }) => ({ ...link, idMcm: Number(link.idMcm) })),
        };
    }
    sentView(status, activated) {
        return {
            state: activated ? (status?.state ?? 'never-sent') : 'waiting-activation',
            requestedAt: status?.requestedAt ?? null,
            confirmedAt: activated ? (status?.confirmedAt ?? null) : null,
        };
    }
    scopeClause(scopedCondoIds, params) {
        if (!scopedCondoIds)
            return '1 = 1';
        const placeholders = scopedCondoIds.map((condoId) => params.add(String(condoId).toLowerCase()));
        return `${condo_admin_user_catalog_1.USER_LINK_ALIAS}.uuidInstall IN (${placeholders.join(', ')})`;
    }
};
exports.CondoAdminUserQueryService = CondoAdminUserQueryService;
exports.CondoAdminUserQueryService = CondoAdminUserQueryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService])
], CondoAdminUserQueryService);
//# sourceMappingURL=condo-admin-user-query.service.js.map