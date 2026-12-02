import { Injectable, Logger } from "@nestjs/common";
import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";
import { TransactionStatusLegacy } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";
import {
    LegacyDeliveryItemInterface,
    LegacyDeliveryPageInterface,
    LegacyDeliveryPageRequestInterface,
    LegacyTransactionLogInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import { toIso, toNumber, toText } from "./legacy-condo-snapshot.assembler";

/**
 * ACL da página de encomendas do legado (PROPOSTA §6.1 e §5.6).
 *
 * Cada item carrega a **trilha completa de `MLLOGTRANSACAO`**, ordenada por
 * `IDLOGTRANSACAO` — nunca por fase lógica nem por `DHLOGTRANSACAO`: a trilha
 * **não é monotônica** em progresso de negócio (§5.6.3, transação 218881 de QA:
 * `8 → 0 → 5`). `DHLOGTRANSACAO` alimenta o `at` do step, não a ordem.
 *
 * A derivação status → step (§5.6.4) é do **ews006** (T7): aqui a trilha viaja
 * crua, com `OBS` preservado (R9).
 */

/** `MLTRANSACAO` ⨝ `MLLOCACAO` ⨝ `MLBOX` ⨝ `MLTAMANHOBOX` */
export interface RawDeliveryRow {
    idTransacao: number;
    uuidTransacao: string;
    idUsuarioDest: number;
    snMcm: string;
    tag: number;
    tamanho: string;
    dhTransacao: Date;
    /** `MLLOCACAO.DHINICIO` — a data da entrega; nula sem locação */
    dhInicio: Date;
    /** `MLLOCACAO.DHFIM` — retirada, coleta ou cancelamento; nula com a encomenda no box */
    dhFim: Date;
    dhValidity: Date;
    stTransacao: number;
    /** `MLTRANSACAO.DTSTTRANSACAO` — último câmbio de status; a marca d'água (T21 §6.3) */
    dtStTransacao: Date;
    entregador: number;
    deliveryMode: number;
    /** `MLTRANSACAO.OBS` — varchar(30) **da transação**, distinto do `OBS` da trilha */
    obs: string;
    /** `MLTRANSACAO.PSW` — **cifrada**, como está no Delphi; o assembler decifra (T22) */
    psw: string;
}

/** `MLLOGTRANSACAO` ⨝ `MLSTTRANSACAO` */
export interface RawDeliveryLogRow {
    idTransacao: number;
    idLogTransacao: number;
    idStTransacao: number;
    nome: string;
    dhLogTransacao: Date;
    obs: string;
}

@Injectable()
export class LegacyDeliveryPageAssembler {

    private readonly logger = new Logger(LegacyDeliveryPageAssembler.name);

    /**
     * A decifra da `PSW` é **reúso**, não cópia (T22).
     *
     * A `CHAVE_BOX` está hardcoded e, até a T24, estava **duplicada** em duas
     * classes do serviço; hoje tem uma cópia só, em
     * `src/common/services/delphi/crypto/chave-box.ts`. Uma cópia da chave aqui
     * garantiria que a próxima alteração esquecesse uma delas, então o
     * assembler injeta o `TransactionService` e chama `decryptString`, que é a
     * inversa declarada do `encryptString` do mesmo arquivo.
     *
     * O custo é o `TransactionServiceModule` no `imports` do módulo do leitor —
     * grafo de DI a mais para não ter chave a mais.
     */
    constructor(private readonly transactionService: TransactionService) {}

    assemble(
        request: LegacyDeliveryPageRequestInterface,
        total: number,
        rows: RawDeliveryRow[],
        logs: RawDeliveryLogRow[],
    ): LegacyDeliveryPageInterface {

        const trailByTransaction = this.groupLogs(logs);

        return {
            uuidInstall: request.uuidInstall,
            total,
            offset: request.offset,
            limit: request.limit,
            items: rows.map((row) => this.toItem(row, trailByTransaction.get(toNumber(row.idTransacao)) ?? [])),
        };
    }

    private toItem(row: RawDeliveryRow, logs: LegacyTransactionLogInterface[]): LegacyDeliveryItemInterface {
        return {
            idTransacao: toNumber(row.idTransacao),
            uuidTransacao: toText(row.uuidTransacao),
            idUsuarioDest: toNumber(row.idUsuarioDest),
            // Nulos quando a transação não tem `MLLOCACAO`: é o insumo do
            // `DeliveryBoxUnresolved` (§5.4), não motivo para omitir a encomenda.
            snMcm: toText(row.snMcm),
            tag: toNumber(row.tag),
            tamanho: toText(row.tamanho),
            // `DHTRANSACAO` é carimbo de sincronismo, e não data de negócio: quem
            // importa histórico lê `dhInicio` (a entrega) e `dhFim` (o desfecho),
            // que saem de `MLLOCACAO` e não são reescritos pelo cliente da API.
            dhTransacao: toIso(row.dhTransacao),
            dhInicio: toIso(row.dhInicio),
            dhFim: toIso(row.dhFim),
            dhValidity: toIso(row.dhValidity),
            stTransacao: toNumber(row.stTransacao) as TransactionStatusLegacy,
            // `DTSTTRANSACAO` é a data do último câmbio de status — a única marca
            // d'água capaz de reconciliar uma pendente antiga (T21 §6.3); os três
            // seguintes viajam por R9: dado de origem não se descarta em silêncio.
            dtStTransacao: toIso(row.dtStTransacao),
            entregador: toNumber(row.entregador),
            deliveryMode: toNumber(row.deliveryMode),
            obs: toText(row.obs),
            // A senha de retirada legada, **decifrada aqui e só aqui** (T22).
            psw: this.decipher(row),
            logs,
        };
    }

    /**
     * `MLTRANSACAO.PSW` cifrada → texto claro.
     *
     * `undefined` — e não `''` — quando não há senha legível: o campo é opcional
     * no contrato, e um `''` chegaria ao ews006 como "senha vazia" em vez de
     * "sem senha legada", que é o que faz o trigger gerar a senha do jeito de
     * hoje.
     *
     * Senha ilegível **não derruba a página**: um criptograma corrompido numa
     * transação de 2019 não pode custar as outras 999 da página. O fato é
     * registrado no log com o `IDTRANSACAO`, e a encomenda entra pelo caminho de
     * sempre.
     */
    private decipher(row: RawDeliveryRow): string | undefined {

        const encrypted = toText(row.psw);
        if (!encrypted) return undefined;

        const plain = this.transactionService.decryptString(encrypted);

        if (plain === null) {
            this.logger.warn(
                `MLTRANSACAO.PSW da transação ${toNumber(row.idTransacao)} não decifrou — `
                + 'a encomenda segue sem senha legada e o ews006 gera a dele',
            );
            return undefined;
        }

        return plain;
    }

    /**
     * A consulta já devolve os logs ordenados por `IDTRANSACAO, IDLOGTRANSACAO`;
     * a ordenação é reafirmada aqui para que a garantia da §5.6.3 não dependa da
     * ordem de entrega do driver.
     */
    private groupLogs(logs: RawDeliveryLogRow[]): Map<number, LegacyTransactionLogInterface[]> {
        const grouped = new Map<number, LegacyTransactionLogInterface[]>();

        for (const log of logs) {
            const idTransacao = toNumber(log.idTransacao);
            if (!grouped.has(idTransacao)) grouped.set(idTransacao, []);

            grouped.get(idTransacao).push({
                idLogTransacao: toNumber(log.idLogTransacao),
                idStTransacao: toNumber(log.idStTransacao) as TransactionStatusLegacy,
                nome: toText(log.nome),
                dhLogTransacao: toIso(log.dhLogTransacao),
                obs: toText(log.obs),
            });
        }

        for (const trail of grouped.values()) trail.sort((a, b) => a.idLogTransacao - b.idLogTransacao);

        return grouped;
    }
}
