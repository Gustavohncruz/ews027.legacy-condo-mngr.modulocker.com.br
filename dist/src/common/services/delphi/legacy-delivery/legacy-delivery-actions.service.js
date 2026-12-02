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
var LegacyDeliveryActionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryActionsService = exports.LegacyDeliveryNotPickableError = exports.LegacyDeliveryWithoutBoxError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_delivery_cancel_service_1 = require("../app-bff/app-bff-delivery-cancel.service");
const app_bff_delivery_renew_service_1 = require("../app-bff/app-bff-delivery-renew.service");
const app_bff_admin_ticket_service_1 = require("../app-bff/app-bff-admin-ticket.service");
const ez_vault_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/ews007/ez-vault/ez-vault.service");
const wpp_message_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service");
const delivery_actions_enum_1 = require("../../../../components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum");
const legacy_delivery_state_1 = require("../../../constants/legacy-delivery-state");
const legacy_delivery_query_service_1 = require("./legacy-delivery-query.service");
class LegacyDeliveryWithoutBoxError extends Error {
}
exports.LegacyDeliveryWithoutBoxError = LegacyDeliveryWithoutBoxError;
class LegacyDeliveryNotPickableError extends Error {
}
exports.LegacyDeliveryNotPickableError = LegacyDeliveryNotPickableError;
const PICKUP_EXTENDED_EXPIRED_OBSERVATION = 'Prazo vencido: apresente este QR code no Modulocker para retirar';
const PICKUP_EXTENDED_OBSERVATION = 'Apresente este QR code no Modulocker para retirar';
const TIMEZONE = 'America/Sao_Paulo';
let LegacyDeliveryActionsService = LegacyDeliveryActionsService_1 = class LegacyDeliveryActionsService {
    constructor(dataSource, query, cancelService, renewService, ticketService, ezVault, wpp) {
        this.dataSource = dataSource;
        this.query = query;
        this.cancelService = cancelService;
        this.renewService = renewService;
        this.ticketService = ticketService;
        this.ezVault = ezVault;
        this.wpp = wpp;
        this.logger = new common_1.Logger(LegacyDeliveryActionsService_1.name);
    }
    async cancel(uuid, operator, scopedCondoIds) {
        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        await this.cancelService.cancelFromPlatform(Number(row.idTransacao), LegacyDeliveryActionsService_1.describe(operator));
        return { id: uuid, legacyCode: Number(row.idTransacao) };
    }
    async normalizeBox(snmcm, input) {
        const normalizedBoxes = [];
        const closedTransactions = [];
        let idMcm;
        await this.dataSource.transaction(async (manager) => {
            const [mcm] = await manager.query(`SELECT TOP 1 SNMCM, IDMCM FROM MLMCM WITH(NOLOCK) WHERE SNMCM = @0`, [snmcm]) ?? [];
            if (!mcm?.SNMCM) {
                throw new Error(`Serial Number ${snmcm} não encontrado.`);
            }
            idMcm = Number(mcm.IDMCM);
            const [param] = await manager.query(`SELECT TOP 1 VALOR FROM MLPARAME WITH(NOLOCK) WHERE CHAVE = 'BROKER_IP_MODULOCKER'`) ?? [];
            const host = String(param?.VALOR ?? '').trim();
            const serialHeader = `serial=${String(mcm.SNMCM).trim()}`;
            const requestedBoxes = (input?.boxes ?? [])
                .map((b) => Number(b))
                .filter((b) => Number.isInteger(b) && b > 0);
            let targetTags;
            if (requestedBoxes.length > 0) {
                targetTags = Array.from(new Set(requestedBoxes));
            }
            else {
                const rows = await manager.query(`
                SELECT DISTINCT B.TAG
                FROM MLMCM M WITH(NOLOCK)
                    JOIN MLMODULE MO WITH(NOLOCK) ON M.IDMCM = MO.IDMCM
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDMODULE = MO.IDMODULE
                    JOIN MLBOX B WITH(NOLOCK) ON B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
                WHERE M.SNMCM = @0
                  AND B.TAG <> 255
                ORDER BY B.TAG
                `, [snmcm]) ?? [];
                targetTags = rows.map((r) => Number(r.TAG));
            }
            if (targetTags.length === 0) {
                return;
            }
            for (const tag of targetTags) {
                const tid = LegacyDeliveryActionsService_1.generateCommandTid(idMcm);
                const body = JSON.stringify({
                    tid: Number(tid),
                    command: 7,
                    args: { box: tag },
                });
                await manager.query(`
                INSERT INTO MLQUEUECMD (DTCMD, STCMD, URL, BODY, HEADER, HOST, IDMCM)
                VALUES (GETDATE(), 0, '/v1/mlproxy/command', @0, @1, @2, @3)
                `, [body, serialHeader, host, idMcm]);
                const activeRentals = await manager.query(`
                SELECT L.IDTRANSACAO
                FROM MLLOCACAO L WITH(NOLOCK)
                    JOIN MLBOX B WITH(NOLOCK) ON L.IDBOX = B.IDBOX
                WHERE L.IDMCM = @0
                  AND B.TAG = @1
                  AND L.DHFIM IS NULL
                  AND L.IDTRANSACAO IS NOT NULL
                `, [idMcm, tag]) ?? [];
                for (const rental of activeRentals) {
                    const idTransacao = Number(rental.IDTRANSACAO);
                    if (idTransacao <= 0)
                        continue;
                    await manager.query(`
                    UPDATE MLTRANSACAO
                       SET STTRANSACAO = 12
                     WHERE ISNULL(STTRANSACAO, 0) NOT IN ( 5, 6, 9, 10, 12, 13)
                       AND IDTRANSACAO = @0;

                    UPDATE MLLOCACAO
                       SET DHFIM = GETUTCDATE()
                     WHERE DHFIM IS NULL
                       AND IDTRANSACAO = @0;
                    `, [idTransacao]);
                    closedTransactions.push(idTransacao);
                }
                normalizedBoxes.push(tag);
            }
        });
        return {
            idMcm,
            normalizedBoxes,
            closedTransactions: Array.from(new Set(closedTransactions)),
        };
    }
    static generateCommandTid(idMcm) {
        const suffix = Array.from({ length: 3 }, () => Math.floor(Math.random() * 9)).join('');
        return `${idMcm}${suffix}`;
    }
    async renew(uuid, operator, scopedCondoIds, notes) {
        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        const result = await this.renewService.renewFromPlatform(Number(row.idTransacao), notes ?? '');
        this.logger.log(`Encomenda ${row.idTransacao} renovada por ${LegacyDeliveryActionsService_1.describe(operator)}`);
        return {
            id: uuid,
            legacyCode: Number(row.idTransacao),
            notes: result.notes,
            expiresAt: result.expiresAt,
        };
    }
    async collect(uuid, operator, scopedCondoIds) {
        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        const idUsuario = await this.legacyUserOf(operator);
        const ticket = await this.ticketService.collectFromPlatform(Number(row.idTransacao), idUsuario, LegacyDeliveryActionsService_1.boxOf(row));
        this.logger.log(`Coleta da encomenda ${row.idTransacao} emitida por ${LegacyDeliveryActionsService_1.describe(operator)}`);
        return { id: uuid, legacyCode: Number(row.idTransacao), ...ticket };
    }
    async append(uuid, operator, scopedCondoIds) {
        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        const idUsuario = await this.legacyUserOf(operator);
        const ticket = await this.ticketService.addItemFromPlatform(Number(row.idTransacao), idUsuario, LegacyDeliveryActionsService_1.boxOf(row));
        this.logger.log(`Adição de item na encomenda ${row.idTransacao} emitida por ${LegacyDeliveryActionsService_1.describe(operator)}`);
        return { id: uuid, legacyCode: Number(row.idTransacao), ...ticket };
    }
    async pickupExtended(uuid, scopedCondoIds) {
        const { row, ticket } = await this.pickupExtendedTicket(uuid, scopedCondoIds);
        return { id: uuid, legacyCode: Number(row.idTransacao), ticket };
    }
    async pickupExtendedByWhatsapp(uuid, input, scopedCondoIds) {
        const { row, ticket } = await this.pickupExtendedTicket(uuid, scopedCondoIds);
        const expired = legacy_delivery_state_1.LEGACY_DELIVERY_STATUS.EXPIRED.states.some((state) => state === Number(row.state))
            || (row.expiresAt != null && new Date(row.expiresAt).getTime() <= Date.now());
        const payload = {
            to: input.phone,
            name: input.name,
            box: String(row.tag ?? ''),
            size: row.boxSize ?? '',
            complements: row.unitText ? [row.unitText] : [],
            expiresAt: !expired && row.expiresAt
                ? new Date(row.expiresAt).toLocaleDateString('pt-BR', { timeZone: TIMEZONE }) : '',
            expiresAtTime: !expired && row.expiresAt
                ? new Date(row.expiresAt).toLocaleTimeString('pt-BR', { timeZone: TIMEZONE, hour: '2-digit', minute: '2-digit' }) : '',
            qrcodeData: ticket,
            password: '',
            location: `${row.condoDescription}: ${row.mcmDescription}`,
            observation: expired ? PICKUP_EXTENDED_EXPIRED_OBSERVATION : PICKUP_EXTENDED_OBSERVATION,
            operationCode: String(row.idTransacao),
            transactionId: row.uuidTransacao ?? undefined,
        };
        const response = expired
            ? await this.wpp.sendDeliveryPickupExtended(payload)
            : await this.wpp.sendDeliveryAvailableWithId(payload);
        if (!response?.success)
            throw new Error('Falha ao enviar o QR code por WhatsApp');
        this.logger.log(`QR de retirada com extensão da encomenda ${row.idTransacao} enviado por WhatsApp`);
        return { id: uuid, legacyCode: Number(row.idTransacao) };
    }
    async pickupExtendedTicket(uuid, scopedCondoIds) {
        const row = await this.query.findByUuid(uuid, scopedCondoIds);
        if (!(0, legacy_delivery_state_1.legacyDeliveryActions)(row.state).includes(delivery_actions_enum_1.DeliveryActions.PickupExtended))
            throw new LegacyDeliveryNotPickableError('Ação não permitida para o estado da encomenda.');
        const [source] = await this.dataSource.query(`
            SELECT T.IDUSUARIODEST, M.CAHTAVALIDITYMIN
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = @1 )
            WHERE T.IDTRANSACAO = @0
        `, [row.idTransacao, row.idMcm]) ?? [];
        const userId = Number(source?.IDUSUARIODEST ?? 0);
        const extensionMinutes = Number(source?.CAHTAVALIDITYMIN ?? 0);
        if (!row.snMcm || !userId || !extensionMinutes)
            throw new LegacyDeliveryNotPickableError('A encomenda não tem destinatário, modulocker ou prazo de validade para o QR de retirada.');
        const generated = await this.ezVault.createLegacyPickupExtendedTicket({
            serialNumber: row.snMcm,
            userId,
            transactionHash: app_bff_admin_ticket_service_1.AppBffAdminTicketService.hash(Number(row.idTransacao)),
            extensionMinutes,
        });
        if (!generated?.ticket)
            throw new Error('Falha ao gerar o QR code de retirada com extensão de prazo');
        return { row, ticket: generated.ticket };
    }
    async legacyUserOf(operator) {
        if (!operator?.id)
            return null;
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE UUIDUSUARIO = @0
        `, [operator.id]) ?? [];
        if (!row) {
            this.logger.debug(`Operador ${operator.id} não tem cadastro no legado; a operação vai sem IDUSUARIO`);
            return null;
        }
        return Number(row.IDUSUARIO);
    }
    static boxOf(row) {
        const tag = Number(row.tag ?? 0);
        if (!tag)
            throw new LegacyDeliveryWithoutBoxError('A encomenda não está em nenhuma caixa; a operação precisa de uma.');
        return tag;
    }
    static describe(operator) {
        return `${operator?.name ?? 'desconhecido'} (${operator?.id ?? '-'})`;
    }
};
exports.LegacyDeliveryActionsService = LegacyDeliveryActionsService;
exports.LegacyDeliveryActionsService = LegacyDeliveryActionsService = LegacyDeliveryActionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        legacy_delivery_query_service_1.LegacyDeliveryQueryService,
        app_bff_delivery_cancel_service_1.AppBffDeliveryCancelService,
        app_bff_delivery_renew_service_1.AppBffDeliveryRenewService,
        app_bff_admin_ticket_service_1.AppBffAdminTicketService,
        ez_vault_service_1.BusEzVaultService,
        wpp_message_service_1.BusWppMessageService])
], LegacyDeliveryActionsService);
//# sourceMappingURL=legacy-delivery-actions.service.js.map