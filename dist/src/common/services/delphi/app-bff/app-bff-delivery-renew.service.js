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
var AppBffDeliveryRenewService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffDeliveryRenewService = exports.DeliveryNotRenewableError = exports.DeliveryNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_queue_cmd_constants_1 = require("../../../constants/legacy-queue-cmd.constants");
class DeliveryNotFoundError extends Error {
}
exports.DeliveryNotFoundError = DeliveryNotFoundError;
class DeliveryNotRenewableError extends Error {
}
exports.DeliveryNotRenewableError = DeliveryNotRenewableError;
let AppBffDeliveryRenewService = AppBffDeliveryRenewService_1 = class AppBffDeliveryRenewService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffDeliveryRenewService_1.name);
    }
    async renew(request) {
        return this.execute(Number(request?.deliveryId), String(request?.notes ?? ''), (deliveryId) => this.queued(deliveryId));
    }
    async renewFromPlatform(idTransacao, notes) {
        return this.execute(idTransacao, notes, (deliveryId) => this.lastQueued(deliveryId));
    }
    async execute(deliveryId, notes, findQueued) {
        const [delivery] = await this.dataSource.query(`
            SELECT T.IDTRANSACAO, T.STTRANSACAO, T.IDUSUARIODEST, L.IDMCM, L.DHFIM,
                   MCM.CAHTAVALIDITYMIN
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
            WHERE T.IDTRANSACAO = @0
        `, [deliveryId]) ?? [];
        if (!delivery)
            throw new DeliveryNotFoundError('Transacao nao localizada');
        if (delivery.DHFIM)
            throw new DeliveryNotRenewableError('Transacao nao pode ser renovada no status atual.');
        const state = Number(delivery.STTRANSACAO ?? -1);
        if (AppBffDeliveryRenewService_1.CLOSED_STATES.includes(state))
            throw new DeliveryNotRenewableError('Transacao nao pode ser renovada no status atual.');
        const answer = {
            deliveryId: String(deliveryId),
            notes,
            expiresAt: AppBffDeliveryRenewService_1.expiresAt(Number(delivery.CAHTAVALIDITYMIN ?? 0)),
        };
        if (state === AppBffDeliveryRenewService_1.RENEW_REQUESTED) {
            const queued = await findQueued(deliveryId);
            if (queued) {
                if (Number(queued.STCMD) === legacy_queue_cmd_constants_1.LegacyQueueCmd.FAILED)
                    await this.dataSource.query(`
                        UPDATE MLQUEUECMD SET STCMD = 0, ATTEMPTS = 0 WHERE IDQUEUECMD = @0
                    `, [Number(queued.IDQUEUECMD)]);
                return answer;
            }
        }
        await this.enqueue(deliveryId, notes, delivery);
        return answer;
    }
    async queued(deliveryId) {
        const [queued] = await this.dataSource.query(`
            SELECT Q.IDQUEUECMD, ISNULL(Q.STCMD, 0) STCMD
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
        `, [deliveryId, legacy_queue_cmd_constants_1.LegacyQueueCmd.RENEW_URL]) ?? [];
        return queued;
    }
    async lastQueued(deliveryId) {
        const [queued] = await this.dataSource.query(`
            SELECT TOP 1 Q.IDQUEUECMD, ISNULL(Q.STCMD, 0) STCMD
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
            ORDER BY Q.IDQUEUECMD DESC
        `, [deliveryId, legacy_queue_cmd_constants_1.LegacyQueueCmd.RENEW_URL]) ?? [];
        return queued;
    }
    async enqueue(deliveryId, notes, delivery) {
        const body = JSON.stringify({ IDTRANSACAO: deliveryId, OBS: notes });
        await this.dataSource.transaction(async (manager) => {
            await manager.query(`
                INSERT INTO MLQUEUECMD
                    (HOST, URL, IDMCM, BODY, PRIORITY, ATTEMPTS, DTCMD, IDTRANSACAO, IDUSUARIO)
                VALUES (@0, @1, @2, @3, 1, 0, GETUTCDATE(), @4, @5)
            `, [
                AppBffDeliveryRenewService_1.QUEUE_HOST,
                legacy_queue_cmd_constants_1.LegacyQueueCmd.RENEW_URL,
                Number(delivery.IDMCM ?? 0),
                body,
                deliveryId,
                Number(delivery.IDUSUARIODEST ?? 0),
            ]);
            await manager.query(`
                UPDATE T SET T.STTRANSACAO = @0
                FROM MLTRANSACAO T
                    JOIN MLLOCACAO L ON ( L.IDTRANSACAO = T.IDTRANSACAO AND L.DHFIM IS NULL )
                WHERE T.IDTRANSACAO = @1 AND T.STTRANSACAO IN (0, 4)
            `, [AppBffDeliveryRenewService_1.RENEW_REQUESTED, deliveryId]);
        });
        this.logger.log(`Renovacao enfileirada para a entrega ${deliveryId}`);
    }
    static expiresAt(validityMinutes) {
        const expires = new Date();
        expires.setUTCMinutes(expires.getUTCMinutes() + validityMinutes);
        const minuto = expires.getUTCMinutes();
        if (minuto > 30)
            expires.setUTCHours(expires.getUTCHours() + 1, 0, 0, 0);
        else if (minuto > 0)
            expires.setUTCMinutes(30, 0, 0);
        else
            expires.setUTCMinutes(0, 0, 0);
        return expires.toISOString();
    }
};
exports.AppBffDeliveryRenewService = AppBffDeliveryRenewService;
AppBffDeliveryRenewService.QUEUE_HOST = 'http://127.0.0.1';
AppBffDeliveryRenewService.CLOSED_STATES = [5, 6, 7, 9, 10, 12, 15, 16];
AppBffDeliveryRenewService.RENEW_REQUESTED = 14;
exports.AppBffDeliveryRenewService = AppBffDeliveryRenewService = AppBffDeliveryRenewService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffDeliveryRenewService);
//# sourceMappingURL=app-bff-delivery-renew.service.js.map