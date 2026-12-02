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
var LegacyDeliveryPageAssembler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyDeliveryPageAssembler = void 0;
const common_1 = require("@nestjs/common");
const transaction_service_1 = require("../../delphi/transaction/transaction.service");
const legacy_condo_snapshot_assembler_1 = require("./legacy-condo-snapshot.assembler");
let LegacyDeliveryPageAssembler = LegacyDeliveryPageAssembler_1 = class LegacyDeliveryPageAssembler {
    constructor(transactionService) {
        this.transactionService = transactionService;
        this.logger = new common_1.Logger(LegacyDeliveryPageAssembler_1.name);
    }
    assemble(request, total, rows, logs) {
        const trailByTransaction = this.groupLogs(logs);
        return {
            uuidInstall: request.uuidInstall,
            total,
            offset: request.offset,
            limit: request.limit,
            items: rows.map((row) => this.toItem(row, trailByTransaction.get((0, legacy_condo_snapshot_assembler_1.toNumber)(row.idTransacao)) ?? [])),
        };
    }
    toItem(row, logs) {
        return {
            idTransacao: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.idTransacao),
            uuidTransacao: (0, legacy_condo_snapshot_assembler_1.toText)(row.uuidTransacao),
            idUsuarioDest: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.idUsuarioDest),
            snMcm: (0, legacy_condo_snapshot_assembler_1.toText)(row.snMcm),
            tag: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.tag),
            tamanho: (0, legacy_condo_snapshot_assembler_1.toText)(row.tamanho),
            dhTransacao: (0, legacy_condo_snapshot_assembler_1.toIso)(row.dhTransacao),
            dhInicio: (0, legacy_condo_snapshot_assembler_1.toIso)(row.dhInicio),
            dhFim: (0, legacy_condo_snapshot_assembler_1.toIso)(row.dhFim),
            dhValidity: (0, legacy_condo_snapshot_assembler_1.toIso)(row.dhValidity),
            stTransacao: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.stTransacao),
            dtStTransacao: (0, legacy_condo_snapshot_assembler_1.toIso)(row.dtStTransacao),
            entregador: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.entregador),
            deliveryMode: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.deliveryMode),
            obs: (0, legacy_condo_snapshot_assembler_1.toText)(row.obs),
            psw: this.decipher(row),
            logs,
        };
    }
    decipher(row) {
        const encrypted = (0, legacy_condo_snapshot_assembler_1.toText)(row.psw);
        if (!encrypted)
            return undefined;
        const plain = this.transactionService.decryptString(encrypted);
        if (plain === null) {
            this.logger.warn(`MLTRANSACAO.PSW da transação ${(0, legacy_condo_snapshot_assembler_1.toNumber)(row.idTransacao)} não decifrou — `
                + 'a encomenda segue sem senha legada e o ews006 gera a dele');
            return undefined;
        }
        return plain;
    }
    groupLogs(logs) {
        const grouped = new Map();
        for (const log of logs) {
            const idTransacao = (0, legacy_condo_snapshot_assembler_1.toNumber)(log.idTransacao);
            if (!grouped.has(idTransacao))
                grouped.set(idTransacao, []);
            grouped.get(idTransacao).push({
                idLogTransacao: (0, legacy_condo_snapshot_assembler_1.toNumber)(log.idLogTransacao),
                idStTransacao: (0, legacy_condo_snapshot_assembler_1.toNumber)(log.idStTransacao),
                nome: (0, legacy_condo_snapshot_assembler_1.toText)(log.nome),
                dhLogTransacao: (0, legacy_condo_snapshot_assembler_1.toIso)(log.dhLogTransacao),
                obs: (0, legacy_condo_snapshot_assembler_1.toText)(log.obs),
            });
        }
        for (const trail of grouped.values())
            trail.sort((a, b) => a.idLogTransacao - b.idLogTransacao);
        return grouped;
    }
};
exports.LegacyDeliveryPageAssembler = LegacyDeliveryPageAssembler;
exports.LegacyDeliveryPageAssembler = LegacyDeliveryPageAssembler = LegacyDeliveryPageAssembler_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [transaction_service_1.TransactionService])
], LegacyDeliveryPageAssembler);
//# sourceMappingURL=legacy-delivery-page.assembler.js.map