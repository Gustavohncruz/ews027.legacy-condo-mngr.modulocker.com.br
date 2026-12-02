import { Injectable } from "@nestjs/common";
import {
    LEGACY_DELIVERY_MODE_LABELS,
    LEGACY_DELIVERY_STATUS,
    legacyDeliveryActions,
    legacyDeliveryStatusOf,
} from "src/common/constants/legacy-delivery-state";
import { LegacyQueueCmd } from "src/common/constants/legacy-queue-cmd.constants";
import { TransactionStatusLegacy } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";

/** Uma encomenda lida das tabelas do Delphi, como o driver a devolve. */
export interface LegacyDeliveryRow {
    idTransacao: number;
    uuidTransacao: string | null;
    uuidInstall: string | null;
    condoDescription: string | null;
    idMcm: number | null;
    uuidMcm?: string | null;
    snMcm: string | null;
    mcmDescription: string | null;
    tag: number | null;
    boxSize: string | null;
    recipientName: string | null;
    recipientPhone: string | null;
    unitText: string | null;
    state: number | null;
    /** A entrega na porta (`MLLOCACAO.DHINICIO`). */
    createdAt: Date | null;
    closedAt: Date | null;
    pickedAt: Date | null;
    collectedAt: Date | null;
    canceledAt: Date | null;
    /** O último evento que o Delphi gravou (`DHTRANSACAO`). */
    lastEventAt: Date | null;
    expiresAt: Date | null;
    stateChangedAt: Date | null;
    deliveryMode: number | null;
    carrier: number | null;
    obs: string | null;
}

/** Um passo da trilha `MLLOGTRANSACAO`, só no detalhe. */
export interface LegacyDeliveryStepRow {
    idLogTransacao: number;
    idStTransacao: number;
    nome: string | null;
    dhLogTransacao: Date | null;
    obs: string | null;
}

/** O último comando de renovação da encomenda em `MLQUEUECMD`, só no detalhe. */
export interface LegacyDeliveryRenewalRow {
    stCmd: number | null;
    attempts: number | null;
    requestedAt: Date | null;
    finishedAt: Date | null;
    responseCode: number | null;
    responseMessage: string | null;
}

/**
 * A encomenda do legado no formato que a tela do ews006 já lê.
 *
 * O objetivo é **paridade de campo**: quem desenha a linha da listagem não
 * precisa saber se ela veio da base nova ou do Delphi. Onde o legado não tem o
 * dado, o campo sai `null` — e não omitido, nem preenchido com aproximação.
 *
 * Três campos do ews006 merecem nota, porque a ausência deles é informação:
 * `pickedBy`, `collectedBy` e `canceledBy` saem sempre `null`. O legado registra
 * o **estado** em `MLLOGTRANSACAO.NOME`, não quem o produziu; inventar um autor
 * a partir daí seria pior que não ter. Quem executa pela plataforma fica no
 * audit log, com nome e id da sessão.
 */
@Injectable()
export class LegacyDeliveryViewAssembler {

    buildListItemView(row: LegacyDeliveryRow): Record<string, unknown> {

        const state = row.state === null || row.state === undefined ? null : Number(row.state);
        const statusKey = legacyDeliveryStatusOf(state);
        const status = statusKey ? LEGACY_DELIVERY_STATUS[statusKey] : null;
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
            /**
             * O número e o nome do estado no Delphi viajam junto porque o
             * agrupamento perde informação: `CANCELADA` e
             * `CANCELADA_PELO_BACKOFFICE` viram a mesma etiqueta na tela, e quem
             * apura precisa distinguir. É também o que o suporte pergunta ao
             * telefone.
             */
            legacyState: state === null ? null : {
                code: state,
                name: TransactionStatusLegacy[state] ?? null,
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
                label: LEGACY_DELIVERY_MODE_LABELS[String(deliveryMode)] ?? null,
            },
            carrier: row.carrier === null || row.carrier === undefined ? null : Number(row.carrier),

            recipient: {
                name: row.recipientName,
                phone: row.recipientPhone,
            },
            unit: row.unitText,
            description: row.obs,

            actions: legacyDeliveryActions(state),

            // O legado não tem FSM, nem estado de caixa, nem quem executou.
            fsmState: null,
            boxState: null,
            pickedBy: null,
            collectedBy: null,
            canceledBy: null,
        };
    }

    buildDetailView(
        row: LegacyDeliveryRow,
        steps: LegacyDeliveryStepRow[],
        renewal: LegacyDeliveryRenewalRow | null = null,
    ): Record<string, unknown> {

        return {
            ...this.buildListItemView(row),
            lastRenewal: this.buildRenewalView(renewal),
            steps: steps.map((step) => ({
                step: step.nome,
                legacyState: {
                    code: Number(step.idStTransacao),
                    name: TransactionStatusLegacy[Number(step.idStTransacao)] ?? null,
                },
                order: Number(step.idLogTransacao),
                at: step.dhLogTransacao,
                notes: step.obs,
            })),
        };
    }

    /**
     * O resultado do último pedido de renovação.
     *
     * O `POST action/:id/renew` responde assim que enfileira — quem fala com o
     * equipamento é a fila do Delphi, depois. É por aqui que a tela descobre
     * como terminou: `pending` enquanto a fila tenta, `done` quando o armário
     * aceitou, `failed` quando a fila desistiu. Na falha o próprio Delphi
     * devolve a encomenda ao estado anterior; a resposta do armário vai junto
     * para a tela explicar o porquê.
     */
    private buildRenewalView(renewal: LegacyDeliveryRenewalRow | null): Record<string, unknown> | null {

        if (!renewal) return null;

        const stCmd = renewal.stCmd === null || renewal.stCmd === undefined
            ? null
            : Number(renewal.stCmd);

        const status = stCmd === LegacyQueueCmd.DONE ? 'done'
            : stCmd === LegacyQueueCmd.FAILED ? 'failed'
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
}
