export enum TransactionStatusLegacy {
    AGUARDANDO_RETIRADA = 0,
    LIBERADA_PARA_RETIRADA = 1,
    RETIRADA_PELO_USUARIO = 2,
    APRESENTADA_APOS_VALIDADE = 3,
    EXPIRADA = 4,
    FINALIZADA = 5,
    CANCELADA = 6,
    AGUARDANDO_RESOLUCAO_PORTA = 7,
    APROVACAO_PENDENTE_BOX_ABERTO = 8,
    CANCELADA_APP = 9,
    CONCLUIDO_PELO_APP = 10,
    AGUARDANDO_ABERTURA_DA_PORTA = 11,
    CANCELADA_PELO_BACKOFFICE = 12,
    COLETADA = 13,
    RENOVACAO_EM_ANDAMENTO = 14,
    CONCLUINDO = 15,
    CANCELANDO = 16
}

/**
 * Status que representam uma transação encerrada/finalizada, conforme regra de negócio:
 * FINALIZADA, CANCELADA, CANCELADA_APP, CANCELADA_PELO_BACKOFFICE, COLETADA,
 * CONCLUINDO e CONCLUIDO_PELO_APP.
 *
 * Tipado como ReadonlySet<number> pois `MlTransacao.stTransacao` é `number`.
 */
export const FINISHED_TRANSACTION_STATUSES: ReadonlySet<number> = new Set<number>([
    TransactionStatusLegacy.FINALIZADA,
    TransactionStatusLegacy.CANCELADA,
    TransactionStatusLegacy.CANCELADA_APP,
    TransactionStatusLegacy.CANCELADA_PELO_BACKOFFICE,
    TransactionStatusLegacy.COLETADA,
    TransactionStatusLegacy.CONCLUINDO,
    TransactionStatusLegacy.CONCLUIDO_PELO_APP,
]);