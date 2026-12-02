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
var LegacyDeliveryQueryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryQueryService = exports.LegacyDeliveryNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_queue_cmd_constants_1 = require("../../../constants/legacy-queue-cmd.constants");
const legacy_delivery_state_1 = require("../../../constants/legacy-delivery-state");
const legacy_filter_1 = require("../legacy-filter/legacy-filter");
const legacy_delivery_catalog_1 = require("./legacy-delivery.catalog");
const legacy_delivery_view_assembler_1 = require("./legacy-delivery-view.assembler");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class LegacyDeliveryNotFoundError extends Error {
}
exports.LegacyDeliveryNotFoundError = LegacyDeliveryNotFoundError;
let LegacyDeliveryQueryService = LegacyDeliveryQueryService_1 = class LegacyDeliveryQueryService {
    constructor(dataSource, assembler) {
        this.dataSource = dataSource;
        this.assembler = assembler;
    }
    describeFilters() {
        return {
            ...legacy_delivery_catalog_1.legacyDeliveryCatalog.describe(),
            defaultOrder: legacy_delivery_catalog_1.LEGACY_DELIVERY_DEFAULT_ORDER,
        };
    }
    async search(request, scopedCondoIds) {
        const params = new legacy_filter_1.LegacySqlParams();
        const limit = legacy_delivery_catalog_1.legacyDeliveryCatalog.limitOf(request);
        const offset = legacy_delivery_catalog_1.legacyDeliveryCatalog.offsetOf(request);
        const empty = { info: { total: 0, size: 0, offset, limit }, data: [] };
        if (scopedCondoIds?.length === 0)
            return empty;
        const mcms = scopedCondoIds ? await this.mcmsOf(scopedCondoIds) : undefined;
        if (mcms?.length === 0)
            return empty;
        const mcmList = mcms?.map((idMcm) => params.add(idMcm)).join(', ');
        const text = this.textClause(request?.query, params, mcmList);
        const where = [
            legacy_delivery_catalog_1.legacyDeliveryCatalog.where(request, params),
            text?.clause,
        ].filter(Boolean).join(' AND ');
        const orderBy = legacy_delivery_catalog_1.legacyDeliveryCatalog.orderBy(request?.order, legacy_delivery_catalog_1.LEGACY_DELIVERY_DEFAULT_ORDER, legacy_delivery_catalog_1.LEGACY_DELIVERY_TIEBREAK);
        const window = `
            ${text?.prelude ?? ''}
            WITH W AS (
                SELECT L0.IDTRANSACAO, MAX(L0.IDLOCACAO) IDLOCACAO
                FROM MLLOCACAO L0 WITH(NOLOCK)
                WHERE L0.DHINICIO >= DATEADD(DAY, -${legacy_delivery_catalog_1.LEGACY_DELIVERY_WINDOW_DAYS}, GETUTCDATE())
                  ${mcmList ? `AND L0.IDMCM IN (${mcmList})` : ''}
                GROUP BY L0.IDTRANSACAO
            )`;
        const from = `
            FROM W
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = W.IDTRANSACAO )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDLOCACAO = W.IDLOCACAO )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
                LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
            WHERE ${where}`;
        const page = await this.dataSource.query(`
            ${window}
            SELECT COUNT(*) OVER() total, T.IDTRANSACAO idTransacao
            ${from}
            ORDER BY ${orderBy}
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params.values) ?? [];
        const total = page.length
            ? Number(page[0].total)
            : offset > 0
                ? Number((await this.dataSource.query(`${window} SELECT COUNT(*) total ${from}`, params.values))[0]?.total ?? 0)
                : 0;
        const rows = await this.rowsOf(page.map((item) => Number(item.idTransacao)));
        return {
            info: { total, size: rows.length, offset, limit },
            data: rows.map((row) => this.assembler.buildListItemView(row)),
        };
    }
    async findDetailed(uuid, scopedCondoIds) {
        const row = await this.findByUuid(uuid, scopedCondoIds);
        const [steps, renewal] = await Promise.all([
            this.findSteps(Number(row.idTransacao)),
            this.findLastRenewal(Number(row.idTransacao)),
        ]);
        return this.assembler.buildDetailView(row, steps, renewal);
    }
    async findByUuid(uuid, scopedCondoIds) {
        if (scopedCondoIds?.length === 0 || !UUID.test(String(uuid ?? '')))
            throw new LegacyDeliveryNotFoundError('Encomenda não localizada');
        const params = new legacy_filter_1.LegacySqlParams();
        const byUuid = `T.UUIDTRANSACAO = ${params.add(String(uuid))}`;
        const scope = scopedCondoIds
            ? `AND I.UUIDINSTALL IN (${scopedCondoIds.map((id) => `TRY_CONVERT(uniqueidentifier, ${params.add(id)})`).join(', ')})`
            : '';
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 ${LegacyDeliveryQueryService_1.COLUMNS}
            ${LegacyDeliveryQueryService_1.DETAIL_FROM}
            WHERE ${byUuid} ${scope}
        `, params.values) ?? [];
        if (!row)
            throw new LegacyDeliveryNotFoundError('Encomenda não localizada');
        return row;
    }
    async mcmsOf(condoIds) {
        const params = new legacy_filter_1.LegacySqlParams();
        const rows = await this.dataSource.query(`
            SELECT M.IDMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE I.UUIDINSTALL IN (${condoIds.map((id) => `TRY_CONVERT(uniqueidentifier, ${params.add(id)})`).join(', ')})
        `, params.values) ?? [];
        return rows.map((row) => Number(row.IDMCM));
    }
    textClause(query, params, mcmList) {
        const text = String(query ?? '').trim();
        if (!text)
            return null;
        if (/^\d+$/.test(text))
            return {
                clause: `(T.IDTRANSACAO = ${params.add(Number(text))} OR ${(0, legacy_delivery_catalog_1.legacyDeliveryTagIn)([params.add(Number(text))])}`
                    + ` OR U.TELEFONE LIKE ${params.add(`${(0, legacy_filter_1.escapeLike)(text)}%`)} ESCAPE '\\')`,
            };
        const unitPattern = params.add(`%${(0, legacy_filter_1.escapeLike)(text)}%`);
        const prelude = mcmList ? `
            SET NOCOUNT ON;
            DECLARE @unidade TABLE (IDUSUARIO INT PRIMARY KEY);
            INSERT INTO @unidade
            SELECT DISTINCT UE.IDUSUARIO
            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
            WHERE UE.IDMCM IN (${mcmList})
              AND UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO) LIKE ${unitPattern} ESCAPE '\\';` : undefined;
        const parts = [
            `U.NMUSUARIO LIKE ${params.add(`${(0, legacy_filter_1.escapeLike)(text)}%`)} ESCAPE '\\'`,
            prelude
                ? `T.IDUSUARIODEST IN (SELECT IDUSUARIO FROM @unidade)`
                : (0, legacy_delivery_catalog_1.legacyDeliveryUnitMatches)(unitPattern),
        ];
        const states = (0, legacy_filter_1.labelsMatching)(legacy_delivery_catalog_1.LEGACY_DELIVERY_STATUS_LABELS, text)
            .flatMap((key) => [...legacy_delivery_state_1.LEGACY_DELIVERY_STATUS[key].states]);
        if (states.length)
            parts.push(`T.STTRANSACAO IN (${states.map((state) => params.add(state)).join(', ')})`);
        const modes = (0, legacy_filter_1.labelsMatching)(legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS, text);
        if (modes.length)
            parts.push(`T.DELIVERYMODE IN (${modes.map((mode) => params.add(Number(mode))).join(', ')})`);
        return { clause: `(${parts.join(' OR ')})`, prelude };
    }
    async rowsOf(ids) {
        if (!ids.length)
            return [];
        const params = new legacy_filter_1.LegacySqlParams();
        const rows = await this.dataSource.query(`
            SELECT ${LegacyDeliveryQueryService_1.COLUMNS}
            ${LegacyDeliveryQueryService_1.DETAIL_FROM}
            WHERE T.IDTRANSACAO IN (${ids.map((id) => params.add(id)).join(', ')})
        `, params.values) ?? [];
        const byId = new Map(rows.map((row) => [Number(row.idTransacao), row]));
        return ids.map((id) => byId.get(id)).filter(Boolean);
    }
    async findSteps(idTransacao) {
        return this.dataSource.query(`
            SELECT
                LT.IDLOGTRANSACAO   idLogTransacao,
                LT.IDSTTRANSACAO    idStTransacao,
                ST.NOME             nome,
                LT.DHLOGTRANSACAO   dhLogTransacao,
                LT.OBS              obs
            FROM MLLOGTRANSACAO LT WITH(NOLOCK)
            LEFT JOIN MLSTTRANSACAO ST WITH(NOLOCK) ON ST.IDSTTRANSACAO = LT.IDSTTRANSACAO
            WHERE LT.IDTRANSACAO = @0
            ORDER BY LT.IDLOGTRANSACAO
        `, [idTransacao]);
    }
    async findLastRenewal(idTransacao) {
        const [renewal] = await this.dataSource.query(`
            SELECT TOP 1
                Q.STCMD         stCmd,
                Q.ATTEMPTS      attempts,
                Q.DTCMD         requestedAt,
                Q.DTENDSEND     finishedAt,
                Q.CDRESPONSE    responseCode,
                Q.MSGRESPONSE   responseMessage
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
            ORDER BY Q.IDQUEUECMD DESC
        `, [idTransacao, legacy_queue_cmd_constants_1.LegacyQueueCmd.RENEW_URL]) ?? [];
        return renewal ?? null;
    }
};
exports.LegacyDeliveryQueryService = LegacyDeliveryQueryService;
LegacyDeliveryQueryService.DETAIL_FROM = `
        FROM MLTRANSACAO T WITH(NOLOCK)
            OUTER APPLY (
                SELECT TOP 1 L0.IDBOX, L0.IDMCM, L0.DHINICIO, L0.DHFIM
                FROM MLLOCACAO L0 WITH(NOLOCK)
                WHERE L0.IDTRANSACAO = T.IDTRANSACAO
                ORDER BY L0.IDLOCACAO DESC
            ) L
            LEFT JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
            LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
            LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
            LEFT JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( TB.IDTAMANHOBOX = B.IDTAMANHOBOX )`;
LegacyDeliveryQueryService.COLUMNS = `
        T.IDTRANSACAO idTransacao, T.UUIDTRANSACAO uuidTransacao,
        I.UUIDINSTALL uuidInstall, I.DSINSTALL condoDescription,
        L.IDMCM idMcm, M.UUIDMCM uuidMcm, M.SNMCM snMcm, M.DSMCM mcmDescription,
        B.TAG tag, TB.DESCRICAO boxSize,
        U.NMUSUARIO recipientName, U.TELEFONE recipientPhone,
        LEFT(${legacy_delivery_catalog_1.LEGACY_DELIVERY_UNIT}, 400) unitText,
        T.STTRANSACAO state,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.createdAt} createdAt,
        L.DHFIM closedAt,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.pickedAt} pickedAt,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.collectedAt} collectedAt,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.canceledAt} canceledAt,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.lastEventAt} lastEventAt,
        ${legacy_delivery_catalog_1.LEGACY_DELIVERY_DATES.expiresAt} expiresAt,
        T.DTSTTRANSACAO stateChangedAt,
        T.DELIVERYMODE deliveryMode, T.ENTREGADOR carrier, T.OBS obs`;
exports.LegacyDeliveryQueryService = LegacyDeliveryQueryService = LegacyDeliveryQueryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        legacy_delivery_view_assembler_1.LegacyDeliveryViewAssembler])
], LegacyDeliveryQueryService);
//# sourceMappingURL=legacy-delivery-query.service.js.map