import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { LegacyQueueCmd } from "src/common/constants/legacy-queue-cmd.constants";
import {
    LEGACY_DELIVERY_MODE_LABELS,
    LEGACY_DELIVERY_STATUS,
    LegacyDeliveryStatusKey,
} from "src/common/constants/legacy-delivery-state";
import {
    escapeLike,
    labelsMatching,
    LegacySearchRequest,
    LegacySqlParams,
} from "../legacy-filter/legacy-filter";
import {
    LEGACY_DELIVERY_DATES,
    LEGACY_DELIVERY_DEFAULT_ORDER,
    LEGACY_DELIVERY_STATUS_LABELS,
    LEGACY_DELIVERY_TIEBREAK,
    LEGACY_DELIVERY_UNIT,
    LEGACY_DELIVERY_WINDOW_DAYS,
    legacyDeliveryCatalog,
    legacyDeliveryTagIn,
    legacyDeliveryUnitMatches,
} from "./legacy-delivery.catalog";
import {
    LegacyDeliveryRenewalRow,
    LegacyDeliveryRow,
    LegacyDeliveryStepRow,
    LegacyDeliveryViewAssembler,
} from "./legacy-delivery-view.assembler";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A encomenda não existe, ou está fora do escopo de quem perguntou. */
export class LegacyDeliveryNotFoundError extends Error {}

export interface LegacyDeliveryPage {
    info: { total: number; size: number; offset: number; limit: number };
    data: Array<Record<string, unknown>>;
}

/**
 * A listagem de encomendas do legado, lida direto das tabelas do Delphi.
 *
 * Nada é materializado: não há tabela de apoio nem gatilho no banco do Delphi,
 * e a encomenda aparece como o Delphi a deixou no instante da busca.
 *
 * A consulta entra pela locação — `MLLOCACAO (IDMCM, DHINICIO)` —, e não pela
 * transação: a janela é a das encomendas **entregues** nos últimos 120 dias, e
 * o `IDTRANSACAO` não acompanha a data. Vai em duas etapas: primeiro os ids da
 * página e o total, só com as colunas que o filtro pede; depois o detalhe das
 * linhas da página. Calcular a unidade de todas as linhas para mostrar vinte
 * era o que custava segundos.
 *
 * O escopo do gestor **não vem do corpo da requisição**: ele vira a lista de
 * modulockers por onde a consulta entra. Pedir no filtro um condomínio alheio
 * só estreita o conjunto até o vazio.
 */
@Injectable()
export class LegacyDeliveryQueryService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly assembler: LegacyDeliveryViewAssembler,
    ) { }

    describeFilters() {
        return {
            ...legacyDeliveryCatalog.describe(),
            defaultOrder: LEGACY_DELIVERY_DEFAULT_ORDER,
        };
    }

    /**
     * @param scopedCondoIds `undefined` é ausência de escopo (backoffice);
     *        `[]` é gestor sem condomínio nenhum, e o resultado é página vazia.
     *        Nunca é preenchido com algo vindo do corpo da requisição.
     */
    async search(request: LegacySearchRequest, scopedCondoIds?: string[]): Promise<LegacyDeliveryPage> {

        const params = new LegacySqlParams();
        const limit = legacyDeliveryCatalog.limitOf(request);
        const offset = legacyDeliveryCatalog.offsetOf(request);
        const empty = { info: { total: 0, size: 0, offset, limit }, data: [] };

        if (scopedCondoIds?.length === 0) return empty;

        const mcms = scopedCondoIds ? await this.mcmsOf(scopedCondoIds) : undefined;

        if (mcms?.length === 0) return empty;

        const mcmList = mcms?.map((idMcm) => params.add(idMcm)).join(', ');
        const text = this.textClause(request?.query, params, mcmList);
        const where = [
            legacyDeliveryCatalog.where(request, params),
            text?.clause,
        ].filter(Boolean).join(' AND ');
        const orderBy = legacyDeliveryCatalog.orderBy(request?.order, LEGACY_DELIVERY_DEFAULT_ORDER, LEGACY_DELIVERY_TIEBREAK);

        const window = `
            ${text?.prelude ?? ''}
            WITH W AS (
                SELECT L0.IDTRANSACAO, MAX(L0.IDLOCACAO) IDLOCACAO
                FROM MLLOCACAO L0 WITH(NOLOCK)
                WHERE L0.DHINICIO >= DATEADD(DAY, -${LEGACY_DELIVERY_WINDOW_DAYS}, GETUTCDATE())
                  ${mcmList ? `AND L0.IDMCM IN (${mcmList})` : ''}
                GROUP BY L0.IDTRANSACAO
            )`;

        const from = `
            FROM W
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = W.IDTRANSACAO )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDLOCACAO = W.IDLOCACAO )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
                LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
            WHERE ${where}`;

        const page: Array<{ total: number; idTransacao: number }> = await this.dataSource.query(`
            ${window}
            SELECT COUNT(*) OVER() total, T.IDTRANSACAO idTransacao
            ${from}
            ORDER BY ${orderBy}
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params.values) ?? [];

        // Página além do fim não traz linha, e com ela não vem o total.
        const total = page.length
            ? Number(page[0].total)
            : offset > 0
                ? Number((await this.dataSource.query(`${window} SELECT COUNT(*) total ${from}`, params.values))[0]?.total ?? 0)
                : 0;

        const rows = await this.rowsOf(page.map((item) => Number(item.idTransacao)));

        return {
            info: { total, size: rows.length, offset, limit },
            data: rows.map((row) => this.assembler.buildListItemView(row)),
        };
    }

    /**
     * A encomenda pelo uuid, com a trilha do legado.
     *
     * A trilha vem de `MLLOGTRANSACAO`, e **só aqui**, ordenada por
     * `IDLOGTRANSACAO` — a trilha do Delphi não é monotônica no tempo de
     * negócio. Junto vem o último pedido de renovação na fila, que é como a tela
     * sabe se o armário aceitou.
     */
    async findDetailed(uuid: string, scopedCondoIds?: string[]): Promise<Record<string, unknown>> {

        const row = await this.findByUuid(uuid, scopedCondoIds);

        const [steps, renewal] = await Promise.all([
            this.findSteps(Number(row.idTransacao)),
            this.findLastRenewal(Number(row.idTransacao)),
        ]);

        return this.assembler.buildDetailView(row, steps, renewal);
    }

    /**
     * A linha da encomenda, já conferida contra o escopo de quem perguntou, sem
     * a janela de 120 dias: as ações alcançam a encomenda pelo uuid que a tela
     * já tem.
     *
     * Fora do escopo responde **não encontrada**, e não "sem permissão":
     * distinguir as duas confirmaria a existência do uuid para quem varre.
     */
    async findByUuid(uuid: string, scopedCondoIds?: string[]): Promise<LegacyDeliveryRow> {

        // O uuid vai cru para o parâmetro, e não por `TRY_CONVERT`: convertido na
        // consulta, ele tira o seek do índice de `UUIDTRANSACAO`. Malformado,
        // é encomenda que não existe — e não erro de conversão do SQL Server.
        if (scopedCondoIds?.length === 0 || !UUID.test(String(uuid ?? '')))
            throw new LegacyDeliveryNotFoundError('Encomenda não localizada');

        const params = new LegacySqlParams();
        const byUuid = `T.UUIDTRANSACAO = ${params.add(String(uuid))}`;
        const scope = scopedCondoIds
            ? `AND I.UUIDINSTALL IN (${scopedCondoIds.map((id) => `TRY_CONVERT(uniqueidentifier, ${params.add(id)})`).join(', ')})`
            : '';

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 ${LegacyDeliveryQueryService.COLUMNS}
            ${LegacyDeliveryQueryService.DETAIL_FROM}
            WHERE ${byUuid} ${scope}
        `, params.values) ?? [];

        if (!row) throw new LegacyDeliveryNotFoundError('Encomenda não localizada');

        return row;
    }

    /** Os modulockers dos condomínios do escopo, que é por onde a listagem entra. */
    private async mcmsOf(condoIds: string[]): Promise<number[]> {

        const params = new LegacySqlParams();

        const rows = await this.dataSource.query(`
            SELECT M.IDMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE I.UUIDINSTALL IN (${condoIds.map((id) => `TRY_CONVERT(uniqueidentifier, ${params.add(id)})`).join(', ')})
        `, params.values) ?? [];

        return rows.map((row) => Number(row.IDMCM));
    }

    /**
     * O texto livre casa com tudo o que a tela mostra:
     *
     * - só dígitos é o código da encomenda, a caixa ou o começo do telefone — a
     *   pergunta do balcão ("o que está na caixa 12?");
     * - texto que está no rótulo de um estado ou da forma de entrega vira a
     *   lista de códigos dele ("cancel" acha as canceladas);
     * - o resto é o começo do nome do destinatário ou um pedaço da unidade.
     *
     * O nome é o do destinatário da encomenda, e não o do morador de hoje:
     * quem saiu do condomínio continua achável pelas encomendas que recebeu.
     *
     * Com o escopo conhecido, a unidade sai antes, numa variável de tabela,
     * como o conjunto dos moradores daqueles modulockers cujo complemento casa:
     * dentro do `OR` com o nome, o SQL Server varreria os complementos de cada
     * encomenda.
     */
    private textClause(
        query: string | undefined,
        params: LegacySqlParams,
        mcmList?: string,
    ): { clause: string; prelude?: string } | null {

        const text = String(query ?? '').trim();

        if (!text) return null;

        if (/^\d+$/.test(text))
            return {
                clause: `(T.IDTRANSACAO = ${params.add(Number(text))} OR ${legacyDeliveryTagIn([params.add(Number(text))])}`
                    + ` OR U.TELEFONE LIKE ${params.add(`${escapeLike(text)}%`)} ESCAPE '\\')`,
            };

        const unitPattern = params.add(`%${escapeLike(text)}%`);
        const prelude = mcmList ? `
            SET NOCOUNT ON;
            DECLARE @unidade TABLE (IDUSUARIO INT PRIMARY KEY);
            INSERT INTO @unidade
            SELECT DISTINCT UE.IDUSUARIO
            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
            WHERE UE.IDMCM IN (${mcmList})
              AND UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO) LIKE ${unitPattern} ESCAPE '\\';` : undefined;

        const parts = [
            `U.NMUSUARIO LIKE ${params.add(`${escapeLike(text)}%`)} ESCAPE '\\'`,
            prelude
                ? `T.IDUSUARIODEST IN (SELECT IDUSUARIO FROM @unidade)`
                : legacyDeliveryUnitMatches(unitPattern),
        ];

        const states = (labelsMatching(LEGACY_DELIVERY_STATUS_LABELS, text) as LegacyDeliveryStatusKey[])
            .flatMap((key) => [...LEGACY_DELIVERY_STATUS[key].states]);

        if (states.length)
            parts.push(`T.STTRANSACAO IN (${states.map((state) => params.add(state)).join(', ')})`);

        const modes = labelsMatching(LEGACY_DELIVERY_MODE_LABELS, text);

        if (modes.length)
            parts.push(`T.DELIVERYMODE IN (${modes.map((mode) => params.add(Number(mode))).join(', ')})`);

        return { clause: `(${parts.join(' OR ')})`, prelude };
    }

    /** O detalhe das linhas da página, na ordem em que a página veio. */
    private async rowsOf(ids: number[]): Promise<LegacyDeliveryRow[]> {

        if (!ids.length) return [];

        const params = new LegacySqlParams();

        const rows: LegacyDeliveryRow[] = await this.dataSource.query(`
            SELECT ${LegacyDeliveryQueryService.COLUMNS}
            ${LegacyDeliveryQueryService.DETAIL_FROM}
            WHERE T.IDTRANSACAO IN (${ids.map((id) => params.add(id)).join(', ')})
        `, params.values) ?? [];

        const byId = new Map(rows.map((row) => [Number(row.idTransacao), row]));

        return ids.map((id) => byId.get(id)).filter(Boolean);
    }

    private async findSteps(idTransacao: number): Promise<LegacyDeliveryStepRow[]> {

        return this.dataSource.query(`
            SELECT
                LT.IDLOGTRANSACAO   idLogTransacao,
                LT.IDSTTRANSACAO    idStTransacao,
                ST.NOME             nome,
                LT.DHLOGTRANSACAO   dhLogTransacao,
                LT.OBS              obs
            FROM MLLOGTRANSACAO LT WITH(NOLOCK)
            LEFT JOIN MLSTTRANSACAO ST WITH(NOLOCK) ON ST.IDSTTRANSACAO = LT.IDSTTRANSACAO
            WHERE LT.IDTRANSACAO = @0
            ORDER BY LT.IDLOGTRANSACAO
        `, [idTransacao]);
    }

    /**
     * O comando mais recente, pela mesma rota que a renovação enfileira: a
     * encomenda junta um por pedido, e só o último diz como está agora.
     */
    private async findLastRenewal(idTransacao: number): Promise<LegacyDeliveryRenewalRow | null> {

        const [renewal] = await this.dataSource.query(`
            SELECT TOP 1
                Q.STCMD         stCmd,
                Q.ATTEMPTS      attempts,
                Q.DTCMD         requestedAt,
                Q.DTENDSEND     finishedAt,
                Q.CDRESPONSE    responseCode,
                Q.MSGRESPONSE   responseMessage
            FROM MLQUEUECMD Q WITH(NOLOCK)
            WHERE Q.IDTRANSACAO = @0 AND Q.URL = @1
            ORDER BY Q.IDQUEUECMD DESC
        `, [idTransacao, LegacyQueueCmd.RENEW_URL]) ?? [];

        return renewal ?? null;
    }

    /** A encomenda com a última locação dela, seja de quando for. */
    private static readonly DETAIL_FROM = `
        FROM MLTRANSACAO T WITH(NOLOCK)
            OUTER APPLY (
                SELECT TOP 1 L0.IDBOX, L0.IDMCM, L0.DHINICIO, L0.DHFIM
                FROM MLLOCACAO L0 WITH(NOLOCK)
                WHERE L0.IDTRANSACAO = T.IDTRANSACAO
                ORDER BY L0.IDLOCACAO DESC
            ) L
            LEFT JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = L.IDMCM )
            LEFT JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = T.IDUSUARIODEST )
            LEFT JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
            LEFT JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( TB.IDTAMANHOBOX = B.IDTAMANHOBOX )`;

    private static readonly COLUMNS = `
        T.IDTRANSACAO idTransacao, T.UUIDTRANSACAO uuidTransacao,
        I.UUIDINSTALL uuidInstall, I.DSINSTALL condoDescription,
        L.IDMCM idMcm, M.UUIDMCM uuidMcm, M.SNMCM snMcm, M.DSMCM mcmDescription,
        B.TAG tag, TB.DESCRICAO boxSize,
        U.NMUSUARIO recipientName, U.TELEFONE recipientPhone,
        LEFT(${LEGACY_DELIVERY_UNIT}, 400) unitText,
        T.STTRANSACAO state,
        ${LEGACY_DELIVERY_DATES.createdAt} createdAt,
        L.DHFIM closedAt,
        ${LEGACY_DELIVERY_DATES.pickedAt} pickedAt,
        ${LEGACY_DELIVERY_DATES.collectedAt} collectedAt,
        ${LEGACY_DELIVERY_DATES.canceledAt} canceledAt,
        ${LEGACY_DELIVERY_DATES.lastEventAt} lastEventAt,
        ${LEGACY_DELIVERY_DATES.expiresAt} expiresAt,
        T.DTSTTRANSACAO stateChangedAt,
        T.DELIVERYMODE deliveryMode, T.ENTREGADOR carrier, T.OBS obs`;
}
