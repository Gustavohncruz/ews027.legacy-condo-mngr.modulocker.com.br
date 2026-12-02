"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FINISHED_TRANSACTION_STATUSES = exports.TransactionStatusLegacy = void 0;
var TransactionStatusLegacy;
(function (TransactionStatusLegacy) {
    TransactionStatusLegacy[TransactionStatusLegacy["AGUARDANDO_RETIRADA"] = 0] = "AGUARDANDO_RETIRADA";
    TransactionStatusLegacy[TransactionStatusLegacy["LIBERADA_PARA_RETIRADA"] = 1] = "LIBERADA_PARA_RETIRADA";
    TransactionStatusLegacy[TransactionStatusLegacy["RETIRADA_PELO_USUARIO"] = 2] = "RETIRADA_PELO_USUARIO";
    TransactionStatusLegacy[TransactionStatusLegacy["APRESENTADA_APOS_VALIDADE"] = 3] = "APRESENTADA_APOS_VALIDADE";
    TransactionStatusLegacy[TransactionStatusLegacy["EXPIRADA"] = 4] = "EXPIRADA";
    TransactionStatusLegacy[TransactionStatusLegacy["FINALIZADA"] = 5] = "FINALIZADA";
    TransactionStatusLegacy[TransactionStatusLegacy["CANCELADA"] = 6] = "CANCELADA";
    TransactionStatusLegacy[TransactionStatusLegacy["AGUARDANDO_RESOLUCAO_PORTA"] = 7] = "AGUARDANDO_RESOLUCAO_PORTA";
    TransactionStatusLegacy[TransactionStatusLegacy["APROVACAO_PENDENTE_BOX_ABERTO"] = 8] = "APROVACAO_PENDENTE_BOX_ABERTO";
    TransactionStatusLegacy[TransactionStatusLegacy["CANCELADA_APP"] = 9] = "CANCELADA_APP";
    TransactionStatusLegacy[TransactionStatusLegacy["CONCLUIDO_PELO_APP"] = 10] = "CONCLUIDO_PELO_APP";
    TransactionStatusLegacy[TransactionStatusLegacy["AGUARDANDO_ABERTURA_DA_PORTA"] = 11] = "AGUARDANDO_ABERTURA_DA_PORTA";
    TransactionStatusLegacy[TransactionStatusLegacy["CANCELADA_PELO_BACKOFFICE"] = 12] = "CANCELADA_PELO_BACKOFFICE";
    TransactionStatusLegacy[TransactionStatusLegacy["COLETADA"] = 13] = "COLETADA";
    TransactionStatusLegacy[TransactionStatusLegacy["RENOVACAO_EM_ANDAMENTO"] = 14] = "RENOVACAO_EM_ANDAMENTO";
    TransactionStatusLegacy[TransactionStatusLegacy["CONCLUINDO"] = 15] = "CONCLUINDO";
    TransactionStatusLegacy[TransactionStatusLegacy["CANCELANDO"] = 16] = "CANCELANDO";
})(TransactionStatusLegacy || (exports.TransactionStatusLegacy = TransactionStatusLegacy = {}));
exports.FINISHED_TRANSACTION_STATUSES = new Set([
    TransactionStatusLegacy.FINALIZADA,
    TransactionStatusLegacy.CANCELADA,
    TransactionStatusLegacy.CANCELADA_APP,
    TransactionStatusLegacy.CANCELADA_PELO_BACKOFFICE,
    TransactionStatusLegacy.COLETADA,
    TransactionStatusLegacy.CONCLUINDO,
    TransactionStatusLegacy.CONCLUIDO_PELO_APP,
]);
//# sourceMappingURL=transaction-types.js.map