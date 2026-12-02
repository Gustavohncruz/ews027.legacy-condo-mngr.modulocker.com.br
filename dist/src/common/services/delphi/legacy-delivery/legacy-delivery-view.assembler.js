"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryViewAssembler = void 0;
const common_1 = require("@nestjs/common");
const legacy_delivery_state_1 = require("../../../constants/legacy-delivery-state");
const legacy_queue_cmd_constants_1 = require("../../../constants/legacy-queue-cmd.constants");
const transaction_types_1 = require("../../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types");
let LegacyDeliveryViewAssembler = class LegacyDeliveryViewAssembler {
    buildListItemView(row) {
        const state = row.state === null || row.state === undefined ? null : Number(row.state);
        const statusKey = (0, legacy_delivery_state_1.legacyDeliveryStatusOf)(state);
        const status = statusKey ? legacy_delivery_state_1.LEGACY_DELIVERY_STATUS[statusKey] : null;
        const expiresAt = row.expiresAt ?? null;
        const finished = status ? !status.inBox : false;
        const deliveryMode = row.deliveryMode === null || row.deliveryMode === undefined
            ? null
            : Number(row.deliveryMode);
        return {
            id: row.uuidTransacao,
            legacyCode: Number(row.idTransacao),
            code: null,
            condoId: row.uuidInstall,
            condoDescription: row.condoDescription,
            modulockerId: row.uuidMcm ?? null,
            mlSN: row.snMcm,
            mlDescription: row.mcmDescription,
            tag: row.tag === null || row.tag === undefined ? null : Number(row.tag),
            size: row.boxSize,
            transactionState: status?.code ?? null,
            status: statusKey ? { code: statusKey, label: status.label } : null,
            legacyState: state === null ? null : {
                code: state,
                name: transaction_types_1.TransactionStatusLegacy[state] ?? null,
            },
            finished,
            expired: statusKey === 'EXPIRED'
                || (status?.inBox === true && Boolean(expiresAt && new Date() > new Date(expiresAt))),
            createdAt: row.createdAt,
            deliveredAt: row.createdAt,
            pickedAt: row.pickedAt ?? null,
            collectedAt: row.collectedAt ?? null,
            canceledAt: row.canceledAt ?? null,
            closedAt: row.closedAt,
            lastEventAt: row.lastEventAt ?? null,
            expiresAt,
            stateChangedAt: row.stateChangedAt,
            deliveryMode: deliveryMode === null ? null : {
                code: deliveryMode,
                label: legacy_delivery_state_1.LEGACY_DELIVERY_MODE_LABELS[String(deliveryMode)] ?? null,
            },
            carrier: row.carrier === null || row.carrier === undefined ? null : Number(row.carrier),
            recipient: {
                name: row.recipientName,
                phone: row.recipientPhone,
            },
            unit: row.unitText,
            description: row.obs,
            actions: (0, legacy_delivery_state_1.legacyDeliveryActions)(state),
            fsmState: null,
            boxState: null,
            pickedBy: null,
            collectedBy: null,
            canceledBy: null,
        };
    }
    buildDetailView(row, steps, renewal = null) {
        return {
            ...this.buildListItemView(row),
            lastRenewal: this.buildRenewalView(renewal),
            steps: steps.map((step) => ({
                step: step.nome,
                legacyState: {
                    code: Number(step.idStTransacao),
                    name: transaction_types_1.TransactionStatusLegacy[Number(step.idStTransacao)] ?? null,
                },
                order: Number(step.idLogTransacao),
                at: step.dhLogTransacao,
                notes: step.obs,
            })),
        };
    }
    buildRenewalView(renewal) {
        if (!renewal)
            return null;
        const stCmd = renewal.stCmd === null || renewal.stCmd === undefined
            ? null
            : Number(renewal.stCmd);
        const status = stCmd === legacy_queue_cmd_constants_1.LegacyQueueCmd.DONE ? 'done'
            : stCmd === legacy_queue_cmd_constants_1.LegacyQueueCmd.FAILED ? 'failed'
                : 'pending';
        return {
            status,
            queueState: stCmd,
            attempts: Number(renewal.attempts ?? 0),
            requestedAt: renewal.requestedAt,
            finishedAt: renewal.finishedAt,
            response: status === 'pending' ? null : {
                code: renewal.responseCode === null ? null : Number(renewal.responseCode),
                message: renewal.responseMessage,
            },
        };
    }
};
exports.LegacyDeliveryViewAssembler = LegacyDeliveryViewAssembler;
exports.LegacyDeliveryViewAssembler = LegacyDeliveryViewAssembler = __decorate([
    (0, common_1.Injectable)()
], LegacyDeliveryViewAssembler);
//# sourceMappingURL=legacy-delivery-view.assembler.js.map