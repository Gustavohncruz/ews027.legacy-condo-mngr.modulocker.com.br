import {
    DeliveryBoxState,
    DeliveryFsmState,
    DeliveryLifeCycle,
    DeliveryMode,
    DeliveryStep,
} from "../delivery/delivery-types";
import { TransactionStatusLegacy } from "../../ews027/delphi/transaction/types/transaction-types";
import { LegacyTransactionLogInterface } from "../../ews027/legacy-import/legacy-delivery-page.interface";

/**
 * Importação de encomenda histórica — PROPOSTA-IMPORTACAO-LEGADO §6.3 (T7).
 *
 * Payload do pattern `bus-delivery-import-legacy`.
 *
 * **R7: encomenda histórica não passa pela FSM.** `transactionState`, `fsmState`
 * e `boxState` são gravados por repositório — nada é emitido como evento, nada
 * chama `addStep`. Eles podem chegar resolvidos do emissor **ou** ser derivados
 * de `legacy.stTransacao` dentro do ews006 (`delivery-import-resolution.ts`);
 * em ambos os casos a gravação é direta.
 *
 * Não confundir com `LegacyDeliveryImportRequestInterface` do ec016
 * (`ews006/legacy-delivery-import/types`), que é o contrato da **migração de
 * plataforma** (M01) — outro programa, outro payload.
 */

/**
 * Destinatário da encomenda. §1.5 mapeia `MLTRANSACAO.IDUSUARIODEST` para
 * `delivery_residents.userId`, resolvido por `resident_alias.legacyId` (§5.7) —
 * é a única coluna que a proposta declara para este vínculo. Destinatário não
 * resolvido gera `DeliveryUserUnresolved` (Warning, §5.4) e a encomenda entra
 * sem vínculo.
 */
export interface LegacyCondoDeliveryResidentInterface {
    /** `ResidentIdentifierModel.id` no ews034 */
    userId: string;
    /**
     * `delivery_residents.code` — a senha de retirada, **em texto claro** (T22).
     *
     * Vem de `MLTRANSACAO.PSW` decifrada pelo ews027
     * (`LegacyDeliveryItemInterface.psw`). É a senha que o morador já tem e que
     * continua abrindo a caixa depois da migração — decisão do dono do produto
     * em 2026‑08‑07 —, logo é ela o valor correto, e não a que o trigger
     * `trg_delivery_resident_code` geraria.
     *
     * Fica no destinatário, e não no topo do pedido, porque é ali que a coluna
     * mora: `code` é `varchar(6)` de `tbl_007_delivery_resident`. Encomenda cujo
     * `IDUSUARIODEST` não resolve entra **sem** linha de destinatário
     * (`DeliveryUserUnresolved`, §5.4) e portanto sem senha — não há linha onde
     * gravá-la.
     *
     * Ausente ou vazio ⇒ o trigger gera, que é o comportamento de sempre.
     */
    code?: string;
    /**
     * `delivery_residents.name` — o nome do destinatário.
     *
     * A página de encomendas do ews027 devolve só `IDUSUARIODEST`: o SELECT não
     * junta `MLUSUARIO`. O nome vem então de quem já o importou — o
     * `ResidentIdentifierModel` do ews034, a mesma linha que resolve o `userId`
     * —, e não de uma segunda leitura do Delphi.
     *
     * Ausente ⇒ o ews006 grava `''`, que é o comportamento anterior a este
     * campo (a coluna é `NOT NULL` sem default).
     */
    name?: string;
    /** `delivery_residents.phone` — idem `name`, de `ResidentAccountModel.phone` */
    phone?: string;
}

/**
 * Step derivado da trilha — §5.6.5. Um log de `MLLOGTRANSACAO` vira no máximo um
 * step; `order` é **denso** (1..n), atribuído depois da filtragem, porque
 * `DeliveryStepEntity.order` é UNIQUE por delivery.
 */
export interface LegacyCondoDeliveryStepInterface {
    /** Ordem densa 1..n, na sequência de `IDLOGTRANSACAO` */
    order: number;
    step: DeliveryStep;
    /** ISO — de `DHLOGTRANSACAO`, ou `DHTRANSACAO` no step CREATED sintetizado (§5.6.2) */
    at: string;
    /** Guarda `IDSTTRANSACAO`, `IDLOGTRANSACAO` e o `OBS` legado — auditoria (R9) */
    args?: Record<string, any>;
}

/**
 * Cabeçalho e trilha **crus** do Delphi — §5.6.5.
 *
 * ### Por que este bloco existe
 *
 * O contrato original desta interface entrega `steps[]` **já derivados**, o que
 * põe o de-para dos 17 `IDSTTRANSACAO` (§5.6.4) no emissor. A §5.6.5 e o T7
 * decidiram o contrário: `deriveSteps(tx, logs)` mora no ews006
 * (`services/delivery/import/delivery-step-derivation.ts`), e o de-para é dado
 * numa tabela única — duplicá-lo no emissor cria dois lugares para divergir no
 * dia em que um status novo aparecer. O handler mergeado do T7 já consome
 * `legacy.logs` e ignora `steps[]`.
 *
 * O contrato se alinha à implementação, de forma **aditiva**: `steps[]`
 * permanece intacto para quem já o consome, e `legacy` é a matéria-prima para
 * quem prefere delegar a derivação ao ews006.
 *
 * ### A regra do bloco
 *
 * `legacy` é a **matéria-prima crua**; os campos de topo são o **resultado
 * resolvido**. Se o topo vier, ele vale; se não vier, o ews006 deriva daqui.
 * Vindo os dois e discordando, a importação é rejeitada — ver
 * `delivery-import-resolution.ts` no ews006.
 *
 * `dhTransacao` não se repete aqui: é o próprio `createdAt` (§1.5).
 */
export interface LegacyCondoDeliveryLegacyTrailInterface {
    /** MLTRANSACAO.IDTRANSACAO — preservado no `args` do step `CREATED` (R9) */
    idTransacao?: number;
    /**
     * MLTRANSACAO.STTRANSACAO — o status **final** do cabeçalho.
     *
     * Alimenta a derivação de `{fsmState, transactionState, boxState}` quando
     * eles não vêm resolvidos no topo. Não confundir com `logs[].idStTransacao`,
     * que é a trilha e alimenta os steps: um cabeçalho, N logs.
     *
     * `| number` é proposital: o catálogo `MLSTTRANSACAO` bate 17/17 com o enum
     * hoje (§5.6.1), mas o Delphi pode andar sem este de-para acompanhar. Um
     * valor fora do enum precisa **trafegar** para ser rejeitado com o motivo
     * certo, em vez de ser barrado pelo compilador na montagem do payload.
     */
    stTransacao?: TransactionStatusLegacy | number;
    /**
     * MLMCM.CAHTAVALIDITYMIN — a validade configurada, em minutos.
     *
     * Só é lida quando `expiresAt` não vem: `expiresAt = createdAt + N min`.
     * `MLTRANSACAO.DHVALIDITY` é nulo em 99,96% do legado (9.320 de 9.324 em
     * QA), e `tbl_001_delivery.expiresAt` é `NOT NULL` — o **cálculo** é do
     * ews006, o **número** é de quem emite.
     */
    validityMinutes?: number;
    /**
     * `MLLOCACAO.DHFIM` — ISO; o instante em que a encomenda saiu do box.
     *
     * Uma coluna, três desfechos: retirada, coleta e cancelamento terminam a
     * locação do mesmo jeito. Qual deles aconteceu está em
     * {@link stTransacao} — por isso a data viaja **crua**, aqui no bloco
     * `legacy`, e é o ews006 que a grava em `pickedAt`, `collectedAt` ou
     * `canceledAt`: o de-para dos status já mora lá, e uma segunda cópia dele no
     * emissor divergiria na primeira correção.
     *
     * Ausente enquanto a encomenda está no box, e nas transações sem
     * `MLLOCACAO`.
     */
    dhFim?: string;
    /**
     * `MLTRANSACAO.DELIVERYMODE` — **0 = entrega por nome, 1 = entrega por
     * complemento**.
     *
     * O de-para não é suposição: é o que o próprio ews006 escreve quando manda
     * a encomenda para o Delphi no caminho vivo
     * (`delivery-sync-serializer.ts`, `deliveryMode: delivery.deliveryByUnit ? 1 : 0`).
     * Aqui ele viaja na direção contrária, e cru — quem converte para
     * `delivery.deliveryByUnit` é o ews006, do mesmo lado em que a conversão de
     * ida já mora.
     *
     * Não confundir com o `mode` do topo (`DeliveryMode`: NORMAL, CORREIOS,
     * THERMAL_BOX, IFOOD), que é outro eixo e não tem fonte no legado.
     *
     * Ausente ⇒ `deliveryByUnit` fica `false`, que é o default da coluna e o
     * comportamento anterior a este campo.
     */
    deliveryMode?: number;
    /**
     * Trilha completa de `MLLOGTRANSACAO` (§5.6) — a mesma
     * `LegacyDeliveryItemInterface.logs` devolvida por
     * `bus-legacy-import-deliveries`, repassada sem transformação.
     *
     * Vazia ou ausente ⇒ o ews006 sintetiza só o step `CREATED` (§5.6.2).
     */
    logs?: LegacyTransactionLogInterface[];
}

export interface LegacyCondoDeliveryImportRequestInterface {
    /** MLTRANSACAO.UUIDTRANSACAO — vira `delivery.id`; chave natural da idempotência (R3) */
    id: string;
    /** MLMCM.SNMCM */
    mlSn: string;
    /** `CondoModel.id` no ews034 */
    condoId: string;
    /**
     * `delivery.condoDescription` — o nome do condomínio, e `mlDescription` a
     * descrição do Modulocker (`MLMCM.DSMCM`).
     *
     * **Por que viajam no payload, em vez de o ews006 buscá-los.** No caminho
     * vivo quem preenche as duas colunas é `DeliveryFactoryService.enrichWithCondo`,
     * com uma ida ao bus por encomenda. Importação histórica é outra escala — o
     * pior condomínio do parque tem 91.304 transações —, e repetir a consulta
     * por item trocaria duas strings por 91 mil chamadas de bus. Quem emite já
     * tem os dois valores em mãos: o condomínio que acabou de materializar e o
     * snapshot do `MLMCM`.
     *
     * Ausentes ⇒ as colunas ficam nulas, que é o comportamento anterior a estes
     * campos. Elas são nullable e alimentam a listagem e o relatório de
     * encomendas.
     */
    condoDescription?: string;
    /** `delivery.mlDescription` — `MLMCM.DSMCM`; ver `condoDescription` */
    mlDescription?: string;
    /**
     * `delivery.unitId` — a unidade do destinatário no ews034
     * (`UnitCondoResidentModel.unit`).
     *
     * O legado não amarra transação a unidade: `MLTRANSACAO` aponta para o
     * usuário (`IDUSUARIODEST`), e a unidade é atributo do vínculo do morador.
     * Por isso a resolução é de quem emite — mesmo lugar em que `userId` sai de
     * `resident_alias.legacyId` — e não uma derivação que o ews006 pudesse
     * fazer sozinho.
     *
     * Ausente ⇒ coluna nula. É o caso do destinatário não resolvido
     * (`DeliveryUserUnresolved`) e o do morador cuja unidade a análise deixou em
     * branco (`ResidentMultipleUnits`).
     */
    unitId?: string;
    /**
     * `delivery_unit_kinds` — os complementos que **identificam a unidade** na
     * tela: "Bloco: A", "Apto: 101".
     *
     * No caminho vivo quem os grava é `DeliveryFactoryService.enrichWithUnit`,
     * com uma ida ao ews034 por encomenda para buscar a unidade inteira. Numa
     * importação de 91 mil isso seriam 91 mil consultas — e o emissor já tem a
     * cadeia em mãos, porque é ele quem acabou de materializar a unidade.
     *
     * Ausente ⇒ a encomenda entra sem complemento, que é o comportamento
     * anterior a este campo: a listagem mostra o armário e o destinatário, e a
     * unidade fica sem endereço legível.
     */
    unitKinds?: { key: string; value: string }[];
    /** MLBOX.TAG; `0` quando o box não resolve (§5.4, `DeliveryBoxUnresolved`) */
    tag: number;
    /**
     * MLTAMANHOBOX.DESCRICAO — pelo **nome** (P | M | G | GG | C | XG), como já
     * faz `IDeliveryCreate.size`. Enum numérico de tamanho diverge entre as
     * aplicações e trafegar por código silencia o erro.
     */
    size: string;
    mode: DeliveryMode;
    /**
     * ISO — **`MLLOCACAO.DHINICIO`**, a data da entrega: o instante em que o box
     * passou a guardar a encomenda.
     *
     * Não é `MLTRANSACAO.DHTRANSACAO`, que é carimbo de sincronismo do Delphi e
     * é reescrito por quem consome a API — ver `LegacyDeliveryItemInterface`.
     *
     * Continua obrigatório: transação sem `MLLOCACAO` não tem data de entrega a
     * afirmar, e `tbl_001_delivery.createdAt` não admite palpite. Sem ele a
     * importação daquele item é rejeitada com motivo, e não gravada com uma data
     * inventada.
     */
    createdAt: string;
    /**
     * ISO — MLTRANSACAO.DHVALIDITY (§5.6.5, item 4).
     *
     * **Opcional porque é nulo em 99,96% do legado** — 9.320 de 9.324
     * transações medidas em QA. `resolveExpiresAt`
     * (`delivery-import-resolution.ts` no ews006):
     *
     * - presente e parseável ⇒ vale como veio, sem arredondamento;
     * - presente e não parseável ⇒ rejeição (`não é uma data válida`);
     * - ausente ⇒ `createdAt + legacy.validityMinutes`, em minutos exatos;
     * - ausente **e** sem `legacy.validityMinutes` ⇒ rejeição —
     *   `tbl_001_delivery.expiresAt` é `NOT NULL` e não há valor honesto a
     *   inventar. `validityMinutes` não positivo também rejeita.
     */
    expiresAt?: string;
    /**
     * Derivado do estado **final** `MLTRANSACAO.STTRANSACAO` (§5.6.4).
     *
     * **Opcional.** `resolveState` (`delivery-import-resolution.ts` no ews006)
     * trata os três estados como um conjunto, e as três decisões de borda que o
     * docblock daquele módulo numera são:
     *
     * 1. ausente **e** sem `legacy.stTransacao` ⇒ rejeição, campo a campo
     *    (`ausente, e sem legacy.stTransacao não há de onde derivar`). Nunca um
     *    default silencioso: estado chutado fica gravado parecendo correto;
     * 2. `legacy.stTransacao` fora do catálogo `MLSTTRANSACAO`, ou transitório
     *    (`AGUARDANDO_ABERTURA_DA_PORTA`, `RENOVACAO_EM_ANDAMENTO`,
     *    `CONCLUINDO`, `CANCELANDO`) ⇒ rejeição, com motivos distintos porque a
     *    ação corretiva é oposta. Transitório descreve operação em curso, não
     *    estado de repouso — a encomenda vira pendência de importação;
     * 3. presente **e** discordando do derivado de `legacy.stTransacao` ⇒
     *    rejeição. Para **impor** um estado, omita `legacy.stTransacao`: sem
     *    segunda afirmação sobre o mesmo fato, o emissor volta a ser soberano.
     *
     * Preenchimento parcial não é caso especial: com `legacy.stTransacao`
     * presente, cada campo que veio é conferido contra a derivação e cada campo
     * que faltou é preenchido por ela.
     */
    transactionState?: DeliveryLifeCycle;
    /** Idem `transactionState` — opcional, derivável de `legacy.stTransacao` */
    fsmState?: DeliveryFsmState;
    /** Idem `transactionState` — opcional, derivável de `legacy.stTransacao` */
    boxState?: DeliveryBoxState;
    /**
     * Destinatários. **Opcional**: destinatário não resolvido gera
     * `DeliveryUserUnresolved` (Warning, §5.4) e a encomenda entra sem vínculo —
     * o ews006 lê `residents ?? []` e não grava linha nenhuma em
     * `delivery_residents`.
     */
    residents?: LegacyCondoDeliveryResidentInterface[];
    /**
     * Steps já derivados pelo emissor.
     *
     * **Opcional, e o handler mergeado do T7 não o lê.** `DeliveryImportInput`
     * (`services/delivery/import/delivery-import-input.interface.ts` no ews006)
     * sequer declara o campo: os steps saem de `deriveSteps(tx, legacy.logs)`,
     * onde mora o de-para dos 17 `IDSTTRANSACAO` (§5.6.4). Preencher `steps[]`
     * sem `legacy.logs` grava só o step `CREATED` sintetizado (§5.6.2).
     *
     * Mantido no contrato por compatibilidade com quem já o monta; a trilha
     * efetiva é `legacy.logs`.
     *
     * @deprecated ignorado pelo handler — use `legacy.logs`. Mantido por
     * compatibilidade de wire; preenchê-lo não produz steps.
     */
    steps?: LegacyCondoDeliveryStepInterface[];
    /**
     * Cabeçalho e trilha legados crus (§5.6.5).
     *
     * **Opcional, e aditivo a `steps[]`** — quem já monta `steps[]` no emissor
     * segue válido. Preenchendo `legacy`, a derivação passa a ser do ews006, que
     * é onde o de-para dos 17 status mora (`delivery-step-derivation.ts`); é o
     * caminho que o handler do T7, já mergeado, efetivamente percorre.
     *
     * Também é daqui que saem `expiresAt` e os três estados quando o topo os
     * omite — ver `LegacyCondoDeliveryLegacyTrailInterface`.
     */
    legacy?: LegacyCondoDeliveryLegacyTrailInterface;
}
