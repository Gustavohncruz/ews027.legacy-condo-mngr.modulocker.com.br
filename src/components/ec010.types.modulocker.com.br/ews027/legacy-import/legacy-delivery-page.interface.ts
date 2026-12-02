import { TransactionStatusLegacy } from "../delphi/transaction/types/transaction-types";

/**
 * Página de encomendas do legado — PROPOSTA-IMPORTACAO-LEGADO §6.1 e §5.6.
 *
 * Retorno do pattern `bus-legacy-import-deliveries`. **Cada item carrega a
 * trilha `MLLOGTRANSACAO`**: a derivação de steps é "um log = no máximo um
 * step", ordenada por `IDLOGTRANSACAO` — nunca por fase lógica, porque a trilha
 * não é monotônica (§5.6.3).
 */

/**
 * `MLLOGTRANSACAO` ⨝ `MLSTTRANSACAO`.
 *
 * `idStTransacao` é tipado com `TransactionStatusLegacy` porque a §5.6.1 mediu
 * `MLSTTRANSACAO == TransactionStatusLegacy` em 17/17 linhas — o vocabulário já
 * está tipado no ec010. Status sem step no de-para da §5.6.4 gera
 * `DeliveryStatusUnmapped` (Warning, §5.4).
 */
export interface LegacyTransactionLogInterface {
    /** MLLOGTRANSACAO.IDLOGTRANSACAO — é a chave de ORDENAÇÃO (§5.6.3) */
    idLogTransacao: number;
    idStTransacao: TransactionStatusLegacy;
    /** MLSTTRANSACAO.NOME */
    nome: string;
    /** MLLOGTRANSACAO.DHLOGTRANSACAO — ISO; alimenta o `at` do step, não a ordem */
    dhLogTransacao: string;
    /** MLLOGTRANSACAO.OBS — varchar(300), texto livre **do step**; preservado em `args` (R9).
     *  Não confundir com `LegacyDeliveryItemInterface.obs`, que é `MLTRANSACAO.OBS` (varchar(30)),
     *  outra coluna e outro significado — os dois convivem no mesmo payload. */
    obs: string;
}

/** `MLTRANSACAO` ⨝ `MLLOCACAO` — §1.5 */
export interface LegacyDeliveryItemInterface {
    /** MLTRANSACAO.IDTRANSACAO */
    idTransacao: number;
    /** MLTRANSACAO.UUIDTRANSACAO — vira `delivery.id` */
    uuidTransacao: string;
    /** MLTRANSACAO.IDUSUARIODEST — resolvido por `resident_alias.legacyId` (§5.7) */
    idUsuarioDest: number;
    /** MLLOCACAO.IDMCM → MLMCM.SNMCM — vira `delivery.mlSN` */
    snMcm: string;
    /** MLLOCACAO.IDBOX → MLBOX.TAG; sem box resolvido gera `DeliveryBoxUnresolved` (§5.4) */
    tag: number;
    /** MLTAMANHOBOX.DESCRICAO — vira `delivery.size` */
    tamanho: string;
    /**
     * MLTRANSACAO.DHTRANSACAO — ISO.
     *
     * **Não é data de negócio.** É o carimbo de sincronismo do Delphi:
     * confirmado pelo dono do produto em 2026‑08‑17 e visível no dado de QA, em
     * que 9.085 linhas carregam o mesmo valor ao segundo, todas reescritas por
     * um cliente da API. Das 91.629 transações do maior condomínio, 13.649 têm
     * `DHTRANSACAO` divergindo da entrega em mais de um dia, e 90.599 divergem do
     * primeiro log da trilha.
     *
     * A data da entrega é {@link dhInicio}. Este campo continua no contrato
     * porque é o que o Delphi grava e porque removê-lo quebraria quem já o lê —
     * mas quem importa histórico não deve tomar decisão sobre ele.
     */
    dhTransacao: string;
    /**
     * MLLOCACAO.DHINICIO — ISO; **a data da entrega**, e o que vira
     * `delivery.createdAt` e o `at` do step CREATED (§5.6.2).
     *
     * É o instante em que o box passou a guardar a encomenda: a locação começa
     * quando o entregador deposita. Ao contrário de {@link dhTransacao}, não é
     * reescrita pelo sincronismo — em QA, 91.624 das 91.629 transações do maior
     * condomínio têm o valor, e é ele que reproduz o histórico real.
     *
     * Ausente nas transações **sem `MLLOCACAO`**: sem locação não houve box, e
     * não há data de entrega a afirmar. O consumidor decide o que fazer com
     * isso — no ews006 a encomenda é rejeitada com motivo, porque
     * `tbl_001_delivery.createdAt` não admite palpite.
     */
    dhInicio?: string;
    /**
     * MLLOCACAO.DHFIM — ISO; **a data do desfecho**: retirada, coleta ou
     * cancelamento, conforme o estado final da transação.
     *
     * A locação termina quando a encomenda sai do box, seja qual for o motivo —
     * por isso é uma coluna só para os três desfechos, e quem sabe **qual**
     * deles aconteceu é o `STTRANSACAO`. Nula enquanto a encomenda está no box.
     */
    dhFim?: string;
    /** MLTRANSACAO.DHVALIDITY — ISO; vira `delivery.expiresAt` (§5.6.5, item 4) */
    dhValidity: string;
    /** MLTRANSACAO.STTRANSACAO — estado **final**; alimenta `transactionState`/`fsmState` (§5.6.4) */
    stTransacao: TransactionStatusLegacy;
    /**
     * MLTRANSACAO.DTSTTRANSACAO — ISO; `datetime` do **último câmbio de status**,
     * não da criação.
     *
     * É a marca d'água de reconciliação (T21 §6.3): `DHTRANSACAO` diz quando a
     * transação nasceu, e uma transação de dois anos atrás que mudou de estado
     * ontem é invisível para qualquer recorte por criação. Sem este campo no item
     * não há como o consumidor saber **quando** o estado que ele recebeu passou a
     * valer, nem detectar que ele mudou desde a importação anterior.
     *
     * Opcional por compatibilidade: leitor anterior a esta versão não o preenche.
     */
    dtStTransacao?: string;
    /**
     * MLTRANSACAO.ENTREGADOR — id do entregador no legado (`transaction.service.ts:134`,
     * onde o campo é alimentado por `dto.deliveryPerson`).
     *
     * Viaja por R9: é dado de origem que a importação não pode descartar em
     * silêncio. Nulo quando a transação não registrou entregador.
     */
    entregador?: number;
    /**
     * MLTRANSACAO.DELIVERYMODE — modo de entrega do legado
     * (`transaction.service.ts:133,167`).
     *
     * Viaja por R9. **Não** é o `mode` do contrato de importação do ews006, que
     * hoje é constante `NORMAL` por falta de de-para decidido (T21 §5.2, item 6) —
     * é o valor cru do Delphi, para que a decisão seja tomada com o dado à mão.
     */
    deliveryMode?: number;
    /**
     * MLTRANSACAO.OBS — `varchar(30)`, texto livre **da transação**.
     *
     * Não confundir com `LegacyTransactionLogInterface.obs`, que é o texto livre
     * de cada log da trilha. Viaja por R9, pelo mesmo motivo pelo qual o `OBS` da
     * trilha já viajava.
     */
    obs?: string;
    /**
     * `MLTRANSACAO.PSW` — a senha de retirada do legado, **já decifrada** (T22).
     *
     * No Delphi a coluna guarda AES‑256‑ECB em base64
     * (`ews027:transaction.service.ts`, `encryptString`); aqui ela chega em
     * texto claro. A decifra é do **ews027**, na fronteira do ACL: nenhum outro
     * serviço do mesh conhece a chave nem o padding próprio do Delphi (o último
     * byte do último bloco guarda o tamanho do texto).
     *
     * Trafegar em claro é coerente com o destino: `delivery_resident.code` do
     * ews006 é texto claro — o trigger `fn_generate_pick_code` grava 6 dígitos
     * sem cifra nenhuma.
     *
     * **Por que existe:** a senha que o morador tem continua abrindo a caixa
     * depois da migração (decisão do dono do produto, 2026‑08‑07), então é ela
     * o valor correto a persistir — não a que o trigger geraria. Sem este campo
     * o painel exibe um número de 6 dígitos que não é o que funciona.
     *
     * Opcional: leitor anterior a esta versão não o preenche, e transação sem
     * `PSW` legível (nula, vazia ou que não decifra) segue sem ele — aí o
     * trigger do ews006 gera, que é o comportamento de hoje.
     */
    psw?: string;
    /** Trilha completa de `MLLOGTRANSACAO`, §5.6 */
    logs: LegacyTransactionLogInterface[];
}

export interface LegacyDeliveryPageRequestInterface {
    /** MLINSTALL.UUIDINSTALL */
    uuidInstall: string;
    offset: number;
    limit: number;
    /** ISO — recorte incremental por **criação** (`MLTRANSACAO.DHTRANSACAO`) */
    since?: string;
    /**
     * ISO — recorte incremental por **último câmbio de status**
     * (`MLTRANSACAO.DTSTTRANSACAO`).
     *
     * É a marca d'água que o `since` não consegue ser (T21 §6.3): o `since` corta
     * por `DHTRANSACAO`, a data de criação, então uma transação criada há dois
     * anos e alterada ontem **não** aparece num `since` de ontem — logo não existe
     * releitura incremental capaz de reconciliar encomenda pendente. Cortar por
     * `DTSTTRANSACAO` traz exatamente as que mudaram desde a última leitura.
     *
     * Independente do `since` e combinável com ele: os dois recortes entram no
     * `WHERE` conjugados por `AND`, cada um sobre a sua coluna.
     */
    sinceStatusChange?: string;
    onlyPending?: boolean;
}

export interface LegacyDeliveryPageInterface {
    /** MLINSTALL.UUIDINSTALL da página */
    uuidInstall: string;
    total: number;
    offset: number;
    limit: number;
    items: LegacyDeliveryItemInterface[];
}
