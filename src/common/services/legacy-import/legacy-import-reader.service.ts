import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppError } from "src/common/exceptions/appError";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { FINISHED_TRANSACTION_STATUSES } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";
import {
    LegacyCondoListItemInterface,
    LegacyCondoListRequestInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-list-item.interface";
import { LegacyCondoSnapshotInterface } from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-condo-snapshot.interface";
import {
    LegacyDeliveryPageInterface,
    LegacyDeliveryPageRequestInterface,
} from "src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface";
import {
    LegacyCondoSnapshotAssembler,
    RawBusinessModelRow,
    RawCondoHeaderRow,
    RawLogicalUnitRow,
    RawModulockerRow,
    RawResidentRow,
    RawStatsRow,
    RawUnitKindRow,
    RawUnitValueRow,
    toNumber,
    toText,
} from "./assemblers/legacy-condo-snapshot.assembler";
import { LegacyDeliveryPageAssembler, RawDeliveryLogRow, RawDeliveryRow } from "./assemblers/legacy-delivery-page.assembler";
import { LegacySettingsAssembler, RawSettingRow } from "./assemblers/legacy-settings.assembler";

/**
 * Leitor do legado para a importação de condomínios (PROPOSTA §1.1–§1.6, §2.1,
 * §2.3, §6.1, §6.4 · task T1).
 *
 * **Por que é serviço novo e não reúso do `UserService`/`CondoLegacyService`:**
 * a consulta de `findByUuidUsuario` (`user.service.ts:485-490`) exclui usuário
 * com qualquer `MLCOMPLEMENTO` vazio e `user.service.ts:544` filtra condomínio
 * sem unidades. Na sincronização normal isso é correto — cadastro incompleto não
 * sincroniza. **Na importação seria perda de dado silenciosa** (§1.4). Aqui as
 * consultas são próprias e **sem esses filtros**.
 *
 * **R2 — leitura pura.** Nenhum `INSERT`/`UPDATE`/`DELETE` no MSSQL. A única
 * escrita da importação no Delphi é o T8 (`MLMCM.MANAGEMENTNODEJS`).
 *
 * Todas as consultas usam `WITH(NOLOCK)`, padrão do serviço (`user.service.ts:476`),
 * e são **parametrizadas** — nenhum valor de entrada é concatenado no SQL.
 */
@Injectable()
export class LegacyImportReaderService {

    private readonly logger = new Logger(LegacyImportReaderService.name);

    /**
     * Colunas filtráveis do `where`, no molde de `LegacyCondoFilter` — são
     * exatamente os `@FilterAttribute` declarados em `MlInstall` (`id`, `site`,
     * `description`). Chave fora desta lista é ignorada, nunca interpolada.
     */
    private static readonly LIST_FILTER_COLUMNS: Record<string, string> = {
        id: 'I.UUIDINSTALL',
        site: 'I.IDSITE',
        description: 'I.DSINSTALL',
    };

    /** Status terminais, do catálogo do próprio ec010 — "pendente" é o complemento */
    private static readonly FINISHED_STATUSES = [...FINISHED_TRANSACTION_STATUSES].join(', ');

    /**
     * A data da última transação de **cada** install, agregada de uma vez.
     *
     * Substitui a subconsulta correlacionada que a listagem trazia por linha:
     * ela repetia `MAX(DHTRANSACAO)` sobre `MLTRANSACAO` inteira, com um
     * `EXISTS` em `MLLOCACAO` e um ramo `NOT EXISTS` com segundo `EXISTS` em
     * `MLUSUARIO_MLENDERECO`, **uma vez por condomínio**. Medido em QA
     * (2026‑08‑13), com 13 installs, 100.396 transações e 88.818 locações: a
     * listagem levava 9,9 s, contra 0,1 s sem essa coluna. O `listCondos` do
     * ews034 espera 15 s pelo bus, e o reset de uma pipeline — que põe o
     * `getCondoSnapshot` a varrer o mesmo banco — empurrava a listagem para
     * cima desse teto. O sintoma era `TimeoutError` na tela, sem nada de errado
     * com a importação.
     *
     * A regra de escopo é a mesma de {@link transactionScopeCte}, e a
     * equivalência é o que autoriza a troca: um `MAX` sobre a união de dois
     * conjuntos disjuntos é o maior dos dois `MAX`. Conferido valor a valor nos
     * 13 installs de QA — idêntico, em 0,55 s.
     *
     * O predicado correlacionado **continua existindo** para as consultas de
     * encomenda, que recortam transação a transação e não agregam por install.
     */
    private static readonly LAST_TRANSACTION_CTE = `
        WITH TX_LOCACAO AS (
            SELECT M.IDINSTALL, MAX(T.DHTRANSACAO) lastAt
            FROM MLTRANSACAO T WITH(NOLOCK)
            JOIN MLLOCACAO L WITH(NOLOCK) ON L.IDTRANSACAO = T.IDTRANSACAO
            JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = L.IDMCM
            GROUP BY M.IDINSTALL
        ),
        TX_DESTINATARIO AS (
            SELECT M.IDINSTALL, MAX(T.DHTRANSACAO) lastAt
            FROM MLTRANSACAO T WITH(NOLOCK)
            JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON UE.IDUSUARIO = T.IDUSUARIODEST
            JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = UE.IDMCM
            WHERE NOT EXISTS (
                SELECT 1 FROM MLLOCACAO L WITH(NOLOCK) WHERE L.IDTRANSACAO = T.IDTRANSACAO
            )
            GROUP BY M.IDINSTALL
        )
    `;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly snapshotAssembler: LegacyCondoSnapshotAssembler,
        private readonly settingsAssembler: LegacySettingsAssembler,
        private readonly deliveryPageAssembler: LegacyDeliveryPageAssembler,
    ) { }

    /**
     * Lista os condomínios do legado com os agregados que a tela do T9 usa
     * (§6.1). Os contadores são subconsultas correlacionadas: condomínio **sem
     * unidades e sem MCM continua aparecendo**, ao contrário do filtro de
     * `user.service.ts:544` (§1.4).
     */
    async listCondos(request: LegacyCondoListRequestInterface): Promise<QueryFormaterInterface> {

        const offset = Math.max(0, Math.floor(toNumber(request?.offset) ?? 0));
        const limit = Math.floor(toNumber(request?.limit)) > 0 ? Math.floor(toNumber(request.limit)) : 1000;

        const params: unknown[] = [];
        const conditions = this.buildListConditions(request, params);
        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [{ total }] = await this.dataSource.query(`
            SELECT COUNT(*) total
            FROM MLINSTALL I WITH(NOLOCK)
            LEFT JOIN MLOWNER O WITH(NOLOCK) ON O.IDOWNER = I.IDOWNER
            ${where}
        `, params);

        const rows = await this.dataSource.query(`
            ${LegacyImportReaderService.LAST_TRANSACTION_CTE}
            SELECT
                I.UUIDINSTALL   id,
                I.IDSITE        site,
                I.DSINSTALL     description,
                O.CNPJ          cnpj,
                O.RAZAOSOCIAL   razaoSocial,
                (
                    SELECT COUNT(*) FROM MLMCM M WITH(NOLOCK)
                    WHERE M.IDINSTALL = I.IDINSTALL
                ) mcmCount,
                (
                    SELECT COUNT(*) FROM MLMCM M WITH(NOLOCK)
                    WHERE M.IDINSTALL = I.IDINSTALL AND M.STMCM = 1
                ) activeMcmCount,
                (
                    SELECT COUNT(DISTINCT GRUS.IDUSUARIO)
                    FROM MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO GU WITH(NOLOCK) ON GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDUNIDADELOGICA = GU.IDUNIDADELOGICA
                    JOIN MLMODULE MD WITH(NOLOCK) ON MD.IDMODULE = UL.IDMODULE
                    JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = MD.IDMCM
                    WHERE M.IDINSTALL = I.IDINSTALL
                ) userCount,
                (
                    SELECT TOP 1 UL.IDMODELONEGOCIO
                    FROM MLUNIDADELOGICA UL WITH(NOLOCK)
                    JOIN MLMODULE MD WITH(NOLOCK) ON MD.IDMODULE = UL.IDMODULE
                    JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = MD.IDMCM
                    WHERE M.IDINSTALL = I.IDINSTALL
                    GROUP BY UL.IDMODELONEGOCIO
                    ORDER BY COUNT(*) DESC, UL.IDMODELONEGOCIO ASC
                ) businessModel,
                (
                    SELECT MAX(V.lastAt) FROM (VALUES (TL.lastAt), (TD.lastAt)) V(lastAt)
                ) lastTransactionAt
            FROM MLINSTALL I WITH(NOLOCK)
            LEFT JOIN MLOWNER O WITH(NOLOCK) ON O.IDOWNER = I.IDOWNER
            LEFT JOIN TX_LOCACAO TL ON TL.IDINSTALL = I.IDINSTALL
            LEFT JOIN TX_DESTINATARIO TD ON TD.IDINSTALL = I.IDINSTALL
            ${where}
            ORDER BY I.DSINSTALL, I.IDINSTALL
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params);

        return {
            info: {
                total: toNumber(total) ?? 0,
                size: rows.length,
                offset,
                limit,
            },
            data: rows.map((row: any): LegacyCondoListItemInterface => ({
                id: toText(row.id),
                site: toText(row.site),
                // A listagem admite vazio (o item declara "pode vir vazio"); o
                // snapshot, não — lá o nulo é o que dispara `CondoOwnerMissing` (§5.8.2).
                cnpj: toText(row.cnpj) ?? '',
                razaoSocial: toText(row.razaoSocial) ?? '',
                description: toText(row.description),
                mcmCount: toNumber(row.mcmCount) ?? 0,
                userCount: toNumber(row.userCount) ?? 0,
                activeMcmCount: toNumber(row.activeMcmCount) ?? 0,
                // `IDMODELONEGOCIO` predominante entre as unidades lógicas do install
                // (§2.1); 0 quando o install não tem nenhuma — 0 não é ID de catálogo.
                businessModel: toNumber(row.businessModel) ?? 0,
                lastTransactionAt: row.lastTransactionAt ? new Date(row.lastTransactionAt).toISOString() : null,
            })),
        };
    }

    /**
     * Monta o snapshot cru e imutável de um `MLINSTALL` (§6.4, R1), nos 8 passos
     * da T1. Cada passo é uma consulta parametrizada com `WITH(NOLOCK)`.
     */
    async buildSnapshot(uuidInstall: string): Promise<LegacyCondoSnapshotInterface> {

        const header = await this.resolveInstall(uuidInstall);
        const idInstall = toNumber(header.idInstall);

        const [
            unitKinds,
            modulockers,
            unitValues,
            residents,
            businessModels,
            logicalUnits,
            operationalSettings,
            mcmSettings,
            stats,
        ] = await Promise.all([
            this.readUnitKinds(idInstall),
            this.readModulockers(idInstall),
            this.readUnitValues(idInstall),
            this.readResidents(idInstall),
            this.readBusinessModels(),
            this.readLogicalUnits(idInstall),
            this.readOperationalSettings(idInstall),
            this.readMcmSettings(idInstall),
            this.readStats(idInstall),
        ]);

        return this.snapshotAssembler.assemble({
            header,
            unitKinds,
            modulockers,
            unitValues,
            residents,
            businessModels,
            logicalUnits,
            settings: this.settingsAssembler.assemble(operationalSettings, mcmSettings),
            stats,
            readAt: new Date(),
        });
    }

    /**
     * Página de encomendas do install, **cada item com a trilha de
     * `MLLOGTRANSACAO`** ordenada por `IDLOGTRANSACAO` (§5.6, §6.1).
     *
     * ## A página sai da mais nova para a mais antiga
     *
     * `ORDER BY T.IDTRANSACAO DESC`. Numa importação de 91 mil transações — o
     * pior condomínio do parque — a ordem crescente entrega as encomendas de
     * 2023 primeiro e as do mês corrente por último, depois de horas: quem
     * acompanha a migração fica sem ver justamente o que precisa conferir. Na
     * ordem decrescente o material recente entra nos primeiros minutos.
     *
     * A chave é `IDTRANSACAO`, e não `DHTRANSACAO`, porque é sequencial,
     * `NOT NULL` e única — `OFFSET/FETCH` exige ordem total, e empate faria a
     * mesma linha aparecer em duas páginas ou em nenhuma. `DHTRANSACAO` não
     * serve para isso: em QA há 9.085 linhas com o mesmo valor ao segundo,
     * resultado de um `UPDATE` em massa na base legada.
     *
     * O que a inversão custa: uma transação **nova**, criada enquanto a
     * varredura corre, nasce no topo e empurra as demais uma posição adiante, o
     * que faz um item repetir entre páginas. Na ordem crescente isso não
     * acontecia, porque o que nasce vai para o fim. A repetição é absorvida
     * pelo destino — a importação é idempotente por `UUIDTRANSACAO` (R3) e
     * devolve `alreadyImported` — e é o preço de ver o recente primeiro.
     */
    async readDeliveries(request: LegacyDeliveryPageRequestInterface): Promise<LegacyDeliveryPageInterface> {

        const header = await this.resolveInstall(request?.uuidInstall);
        const idInstall = toNumber(header.idInstall);

        const offset = Math.max(0, Math.floor(toNumber(request?.offset) ?? 0));
        const limit = Math.floor(toNumber(request?.limit)) > 0 ? Math.floor(toNumber(request.limit)) : 1000;

        const params: unknown[] = [idInstall];
        const conditions: string[] = [];

        if (request?.since) {
            params.push(new Date(request.since));
            conditions.push(`T.DHTRANSACAO >= @${params.length - 1}`);
        }
        // Marca d'água de reconciliação (T21 §6.3): recorta pelo **último câmbio de
        // status**, não pela criação. Uma transação criada há dois anos que mudou
        // de estado ontem é invisível para o `since` — que corta `DHTRANSACAO` — e
        // é justamente ela que a releitura precisa alcançar. Fica **ao lado** do
        // `since`, conjugado por `AND`: o recorte por criação segue intacto.
        if (request?.sinceStatusChange) {
            params.push(new Date(request.sinceStatusChange));
            conditions.push(`T.DTSTTRANSACAO >= @${params.length - 1}`);
        }
        if (request?.onlyPending) conditions.push(`(${this.pendingPredicate()})`);

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [{ total }] = await this.dataSource.query(`
            ${LegacyImportReaderService.transactionScopeCte('@0')}
            SELECT COUNT(*) total
            FROM TX_INSTALL
            JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDTRANSACAO = TX_INSTALL.IDTRANSACAO
            ${where}
        `, params);

        const rows: RawDeliveryRow[] = await this.dataSource.query(`
            ${LegacyImportReaderService.transactionScopeCte('@0')}
            SELECT
                T.IDTRANSACAO   idTransacao,
                T.UUIDTRANSACAO uuidTransacao,
                T.IDUSUARIODEST idUsuarioDest,
                MCM.SNMCM       snMcm,
                B.TAG           tag,
                TAM.DESCRICAO   tamanho,
                T.DHTRANSACAO   dhTransacao,
                -- A entrega e o desfecho: a locação começa quando o entregador
                -- deposita e termina quando a encomenda sai do box. Nenhuma das
                -- duas é reescrita pelo sincronismo, ao contrário de DHTRANSACAO.
                LOC.DHINICIO    dhInicio,
                LOC.DHFIM       dhFim,
                T.DHVALIDITY    dhValidity,
                T.STTRANSACAO   stTransacao,
                T.DTSTTRANSACAO dtStTransacao,
                T.ENTREGADOR    entregador,
                T.DELIVERYMODE  deliveryMode,
                T.OBS           obs,
                -- Cifrada aqui; o assembler decifra com a CHAVE_BOX do
                -- TransactionService (T22). Sai do ews027 em texto claro.
                T.PSW           psw
            FROM TX_INSTALL
            JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDTRANSACAO = TX_INSTALL.IDTRANSACAO
            ${this.locacaoOuterApply()}
            LEFT JOIN MLMCM MCM WITH(NOLOCK) ON MCM.IDMCM = LOC.IDMCM
            LEFT JOIN MLBOX B WITH(NOLOCK) ON B.IDBOX = LOC.IDBOX
            LEFT JOIN MLTAMANHOBOX TAM WITH(NOLOCK) ON TAM.IDTAMANHOBOX = B.IDTAMANHOBOX
            ${where}
            ORDER BY T.IDTRANSACAO DESC
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params);

        const logs = await this.readTransactionLogs(rows.map((row) => toNumber(row.idTransacao)));

        return this.deliveryPageAssembler.assemble(
            { ...request, offset, limit },
            toNumber(total) ?? 0,
            rows,
            logs,
        );
    }

    /**
     * Passo 1 — `MLINSTALL` **LEFT JOIN** `MLOWNER` **LEFT JOIN** `MLENDERECO`
     * **LEFT JOIN** `MLCIDADE` **LEFT JOIN** `MLUF`.
     *
     * **Obrigatoriamente LEFT:** `MLINSTALL.IDOWNER` pode ser nulo (1 dos 11
     * installs de QA). Com `INNER` o condomínio sumiria do snapshot e a pendência
     * do D4 nunca dispararia (§5.8.2).
     */
    private async resolveInstall(uuidInstall: string): Promise<RawCondoHeaderRow> {

        if (!uuidInstall) throw new AppError('uuidInstall é obrigatório', 400);

        const [header] = await this.dataSource.query(`
            SELECT TOP 1
                I.IDINSTALL     idInstall,
                I.UUIDINSTALL   uuidInstall,
                I.IDSITE        idSite,
                I.DSINSTALL     description,
                O.CNPJ          cnpj,
                O.RAZAOSOCIAL   razaoSocial,
                E.LOGRADOURO    logradouro,
                E.NUMERO        numero,
                E.COMPLEMENTO   complemento,
                E.BAIRRO        bairro,
                E.CEP           cep,
                C.DSCIDADE      cidade,
                U.DSUF          uf
            FROM MLINSTALL I WITH(NOLOCK)
            LEFT JOIN MLOWNER O WITH(NOLOCK) ON O.IDOWNER = I.IDOWNER
            LEFT JOIN MLENDERECO E WITH(NOLOCK) ON E.IDENDERECO = O.IDENDERECO
            LEFT JOIN MLCIDADE C WITH(NOLOCK) ON C.IDCIDADE = E.IDCIDADE
            LEFT JOIN MLUF U WITH(NOLOCK) ON U.IDUF = C.IDUF
            WHERE TRY_CONVERT(uniqueidentifier, I.UUIDINSTALL) = TRY_CONVERT(uniqueidentifier, @0)
        `, [uuidInstall]);

        if (!header) throw new AppError(`Condomínio legado não encontrado para o UUIDINSTALL: ${uuidInstall}`, 404);

        return header;
    }

    /** Passo 2 — `MLOWNER_MLTIPOCOMPLEMENTO` ⨝ `MLTIPOCOMPLEMENTO`, por `ORDEM` */
    private readUnitKinds(idInstall: number): Promise<RawUnitKindRow[]> {
        return this.dataSource.query(`
            SELECT
                OTC.UUIDTIPOCOMPLEMENTO uuidTipoComplemento,
                TC.DSCOMPLEMENTO        dsComplemento,
                OTC.ORDEM               ordem
            FROM MLINSTALL I WITH(NOLOCK)
            JOIN MLOWNER_MLTIPOCOMPLEMENTO OTC WITH(NOLOCK) ON OTC.IDOWNER = I.IDOWNER
            JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON TC.IDTIPOCOMPLEMENTO = OTC.IDTIPOCOMPLEMENTO
            WHERE I.IDINSTALL = @0
            ORDER BY OTC.ORDEM
        `, [idInstall]);
    }

    /**
     * Passo 3 — `MLMCM` ⨝ `MLMODULE` ⨝ `MLUNIDADELOGICA` ⨝ `MLBOX` ⨝
     * `MLTAMANHOBOX` ⨝ `MLTEMPLATEBOX`.
     *
     * `MLBOX` liga-se ao módulo por `IDUNIDADELOGICA`, **não** por `IDMODULE`
     * (§1.6.2). Os joins a jusante são `LEFT` para que MCM sem módulo e módulo
     * sem box cheguem ao snapshot (R9).
     */
    private readModulockers(idInstall: number): Promise<RawModulockerRow[]> {
        return this.dataSource.query(`
            SELECT
                M.SNMCM                 snMcm,
                M.UUIDMCM               uuidMcm,
                M.DSMCM                 dsMcm,
                M.STMCM                 stMcm,
                M.CAHTAVALIDITYMIN      cahtaValidityMin,
                M.APROVACAOAUTOMATICA   aprovacaoAutomatica,
                M.FLBLOCKCADEIRANTE     flBlockCadeirante,
                M.ENABLEOFFLINEPICKUP   enableOfflinePickup,
                M.ISBROKER_MODULOCKER   isBrokerModulocker,
                M.TECNOLOGIACOMUNICACAO tecnologiaComunicacao,
                M.VERSAOTABLET          versaoTablet,
                M.ETIQUETAMCM           etiquetaMcm,
                M.DHATIVACAO            dhAtivacao,
                M.MANAGEMENTNODEJS      managementnodejs,
                M.ISUPGRADED            isUpgraded,

                MD.IDMODULE             idModule,
                MD.NRORDER              nrOrder,
                MD.SNMODULE             snModule,
                MD.IDTEMPLATEBOX        idTemplateBox,
                TB.SKUTEMPLATEBOX       skuTemplateBox,
                TB.DSTEMPLATEBOX        dsTemplateBox,

                B.IDBOX                 idBox,
                B.TAG                   tag,
                B.NUMERO                numero,
                B.LINHA                 linha,
                B.COLUNA                coluna,
                TAM.DESCRICAO           tamanho,
                B.SITUACAO              situacao,
                B.IDPARAMETRO           idParametro
            FROM MLMCM M WITH(NOLOCK)
            LEFT JOIN MLMODULE MD WITH(NOLOCK) ON MD.IDMCM = M.IDMCM
            LEFT JOIN MLTEMPLATEBOX TB WITH(NOLOCK) ON TB.IDTEMPLATEBOX = MD.IDTEMPLATEBOX
            LEFT JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDMODULE = MD.IDMODULE
            LEFT JOIN MLBOX B WITH(NOLOCK) ON B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
            LEFT JOIN MLTAMANHOBOX TAM WITH(NOLOCK) ON TAM.IDTAMANHOBOX = B.IDTAMANHOBOX
            WHERE M.IDINSTALL = @0
            ORDER BY M.SNMCM, MD.NRORDER, B.NUMERO
        `, [idInstall]);
    }

    /**
     * Passo 4 — `MLMCM_COMPLEMENTOPADRAO` por `MLMCM.IDENDERECO`.
     *
     * O `uuidTipoComplemento` sai de `MLOWNER_MLTIPOCOMPLEMENTO` (e não de
     * `MLTIPOCOMPLEMENTO`) porque é essa a chave que vira `tbl_008_unit_kind.id`
     * no destino (§1.3, `sync-create-condo.service.ts:53`).
     */
    private readUnitValues(idInstall: number): Promise<RawUnitValueRow[]> {
        return this.dataSource.query(`
            SELECT
                M.SNMCM                 snMcm,
                OTC.UUIDTIPOCOMPLEMENTO uuidTipoComplemento,
                CP.VLCOMPLEMENTO        vlComplemento,
                CP.ORDEM                ordem
            FROM MLMCM M WITH(NOLOCK)
            JOIN MLINSTALL I WITH(NOLOCK) ON I.IDINSTALL = M.IDINSTALL
            JOIN MLMCM_COMPLEMENTOPADRAO CP WITH(NOLOCK) ON CP.IDENDERECO = M.IDENDERECO
            LEFT JOIN MLOWNER_MLTIPOCOMPLEMENTO OTC WITH(NOLOCK)
                ON OTC.IDOWNER = I.IDOWNER AND OTC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO
            WHERE M.IDINSTALL = @0
            ORDER BY M.SNMCM, CP.ORDEM
        `, [idInstall]);
    }

    /**
     * Passo 5 — `MLGRUPOUSUARIO_MLUSUARIO` ⨝ `MLGRUPOUSUARIO` ⨝
     * `MLUNIDADELOGICA` ⨝ `MLMODULE` ⨝ `MLMCM` ⨝ `MLUSUARIO` ⨝
     * `MLUSUARIO_MLENDERECO` ⨝ `MLCOMPLEMENTO`.
     *
     * **Sem o `NOT EXISTS` de `user.service.ts:485-490`**: usuário com
     * `MLCOMPLEMENTO` nulo ou vazio entra no snapshot. Na sincronização normal
     * excluí-lo é correto; na importação seria perda silenciosa (§1.4).
     */
    private readResidents(idInstall: number): Promise<RawResidentRow[]> {
        return this.dataSource.query(`
            SELECT
                US.IDUSUARIO                idUsuario,
                US.UUIDUSUARIO              uuidUsuario,
                US.NMUSUARIO                nmUsuario,
                US.TELEFONE                 telefone,
                US.GUID                     guid,
                US.TOKEN                    token,
                US.APPVERSION               appVersion,
                US.SYSTEMOP                 systemOp,
                US.IDSTAPP                  idStApp,
                US.FLCADEIRANTE             flCadeirante,
                US.FLRECEIVEINCOMMONBOXES   flReceiveInCommonBoxes,

                MCM.SNMCM                   snMcm,
                ISNULL(GRUS.STUSUARIO, 0)   stUsuario,
                GRUS.FLUSERADM              flUserAdm,

                CO.IDCOMPLEMENTO            idComplemento,
                OTC.UUIDTIPOCOMPLEMENTO     uuidTipoComplemento,
                CO.VLCOMPLEMENTO            vlComplemento,
                CO.ORDEM                    ordem
            FROM MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK)
            JOIN MLGRUPOUSUARIO GU WITH(NOLOCK) ON GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO
            JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDUNIDADELOGICA = GU.IDUNIDADELOGICA
            JOIN MLMODULE MD WITH(NOLOCK) ON MD.IDMODULE = UL.IDMODULE
            JOIN MLMCM MCM WITH(NOLOCK) ON MCM.IDMCM = MD.IDMCM
            JOIN MLINSTALL I WITH(NOLOCK) ON I.IDINSTALL = MCM.IDINSTALL
            JOIN MLUSUARIO US WITH(NOLOCK) ON US.IDUSUARIO = GRUS.IDUSUARIO
            LEFT JOIN MLUSUARIO_MLENDERECO USEN WITH(NOLOCK)
                ON USEN.IDUSUARIO = US.IDUSUARIO AND USEN.IDMCM = MCM.IDMCM
            LEFT JOIN MLCOMPLEMENTO CO WITH(NOLOCK) ON CO.IDENDERECO = USEN.IDENDERECO
            LEFT JOIN MLOWNER_MLTIPOCOMPLEMENTO OTC WITH(NOLOCK)
                ON OTC.IDOWNER = I.IDOWNER AND OTC.IDTIPOCOMPLEMENTO = CO.IDTIPOCOMPLEMENTO
            WHERE MCM.IDINSTALL = @0
            ORDER BY US.IDUSUARIO, MCM.SNMCM, CO.ORDEM
        `, [idInstall]);
    }

    /**
     * Passo 6 — catálogo completo de `MLMODELONEGOCIO` ⨝ `MLOPERACAO` (§2.1).
     *
     * O catálogo é global e vai inteiro: o modelo de origem do install é
     * preservado para auditoria mesmo quando a análise o coage a condomínio
     * (D6 / R9).
     */
    private readBusinessModels(): Promise<RawBusinessModelRow[]> {
        return this.dataSource.query(`
            SELECT
                MN.IDMODELONEGOCIO  idModeloNegocio,
                MN.IDMLOPERACAO     idMlOperacao,
                MN.DSMODELONEGOCIO  dsModeloNegocio,
                OP.DSOPERACAO       dsOperacao,
                MN.BOXEXCLUSIVO     boxExclusivo,
                MN.STMODELONEGOCIO  stModeloNegocio
            FROM MLMODELONEGOCIO MN WITH(NOLOCK)
            LEFT JOIN MLOPERACAO OP WITH(NOLOCK) ON OP.IDMLOPERACAO = MN.IDMLOPERACAO
            ORDER BY MN.IDMODELONEGOCIO
        `);
    }

    /** Passo 6 — `MLUNIDADELOGICA` dos módulos do install (1:1 com `MLMODULE`, §2.1) */
    private readLogicalUnits(idInstall: number): Promise<RawLogicalUnitRow[]> {
        return this.dataSource.query(`
            SELECT
                UL.UUIDUNIDADELOGICA    uuidUnidadeLogica,
                UL.IDMODELONEGOCIO      idModeloNegocio,
                UL.IDMODULE             idModule,
                M.SNMCM                 snMcm,
                UL.DSUNIDADE            dsUnidade,
                UL.STUNIDADELOGICA      stUnidadeLogica,
                UL.DHATIVACAO           dhAtivacao
            FROM MLUNIDADELOGICA UL WITH(NOLOCK)
            JOIN MLMODULE MD WITH(NOLOCK) ON MD.IDMODULE = UL.IDMODULE
            JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = MD.IDMCM
            WHERE M.IDINSTALL = @0
            ORDER BY M.SNMCM, MD.NRORDER
        `, [idInstall]);
    }

    /** Passo 7 — `MLPARAMETROOPERACIONAL` (141 chaves em QA) por MCM do install */
    private readOperationalSettings(idInstall: number): Promise<RawSettingRow[]> {
        return this.dataSource.query(`
            SELECT
                M.SNMCM     snMcm,
                PO.CHAVE    chave,
                PO.VALOR    valor
            FROM MLMCM M WITH(NOLOCK)
            JOIN MLPARAMETROOPERACIONAL PO WITH(NOLOCK) ON PO.IDMCM = M.IDMCM
            WHERE M.IDINSTALL = @0
            ORDER BY M.SNMCM, PO.CHAVE
        `, [idInstall]);
    }

    /** Passo 7 — `MLMCMPARAMETER` (10 chaves em QA) por MCM do install */
    private readMcmSettings(idInstall: number): Promise<RawSettingRow[]> {
        return this.dataSource.query(`
            SELECT
                M.SNMCM     snMcm,
                MP.CHAVE    chave,
                MP.VALOR    valor
            FROM MLMCM M WITH(NOLOCK)
            JOIN MLMCMPARAMETER MP WITH(NOLOCK) ON MP.IDMCM = M.IDMCM
            WHERE M.IDINSTALL = @0
            ORDER BY M.SNMCM, MP.CHAVE
        `, [idInstall]);
    }

    /**
     * Passo 8 — agregados de `MLTRANSACAO` para `stats`.
     *
     * As transações do install saem da {@link transactionScopeCte}, e só então
     * são agregadas. A versão anterior varria `MLTRANSACAO` inteira aplicando o
     * predicado correlacionado linha a linha — o mesmo padrão que a listagem
     * trocou pela {@link LAST_TRANSACTION_CTE}, e pela mesma razão: o custo
     * acompanhava o tamanho da tabela, não o do condomínio.
     */
    private async readStats(idInstall: number): Promise<RawStatsRow> {
        const [stats] = await this.dataSource.query(`
            ${LegacyImportReaderService.transactionScopeCte('@0')}
            SELECT
                COUNT(*) deliveriesTotal,
                SUM(CASE WHEN ${this.pendingPredicate()} THEN 1 ELSE 0 END) deliveriesPending,
                MAX(T.DHTRANSACAO) lastTransactionAt
            FROM TX_INSTALL
            JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDTRANSACAO = TX_INSTALL.IDTRANSACAO
        `, [idInstall]);

        return stats;
    }

    /** Trilha `MLLOGTRANSACAO` ⨝ `MLSTTRANSACAO` das transações da página (§5.6) */
    private async readTransactionLogs(idTransacoes: number[]): Promise<RawDeliveryLogRow[]> {

        if (!idTransacoes.length) return [];

        const placeholders = idTransacoes.map((_, index) => `@${index}`).join(', ');

        return this.dataSource.query(`
            SELECT
                LT.IDTRANSACAO      idTransacao,
                LT.IDLOGTRANSACAO   idLogTransacao,
                LT.IDSTTRANSACAO    idStTransacao,
                ST.NOME             nome,
                LT.DHLOGTRANSACAO   dhLogTransacao,
                LT.OBS              obs
            FROM MLLOGTRANSACAO LT WITH(NOLOCK)
            LEFT JOIN MLSTTRANSACAO ST WITH(NOLOCK) ON ST.IDSTTRANSACAO = LT.IDSTTRANSACAO
            WHERE LT.IDTRANSACAO IN (${placeholders})
            ORDER BY LT.IDTRANSACAO, LT.IDLOGTRANSACAO
        `, idTransacoes);
    }

    /** Uma linha de `MLLOCACAO` por transação — a mais antiga, por `IDLOCACAO` */
    private locacaoOuterApply(): string {
        return `
            OUTER APPLY (
                SELECT TOP 1 L.IDLOCACAO, L.IDMCM, L.IDBOX, L.DHINICIO, L.DHFIM
                FROM MLLOCACAO L WITH(NOLOCK)
                WHERE L.IDTRANSACAO = T.IDTRANSACAO
                ORDER BY L.IDLOCACAO
            ) LOC
        `;
    }

    /**
     * Recorte das transações de um install, como um conjunto de `IDTRANSACAO`
     * — a CTE `TX_INSTALL`, para juntar com `MLTRANSACAO`.
     *
     * A locação manda: a encomenda aconteceu no MCM de `MLLOCACAO` (§1.5). O
     * destinatário só é usado quando **não há locação nenhuma** — sem isso a
     * transação ficaria inalcançável e o histórico se perderia em silêncio (R9);
     * como fonte principal ele seria errado, porque o morador pode estar
     * vinculado a mais de um condomínio (§1.4). O `UNION` dedupa a transação com
     * mais de uma locação.
     *
     * **Por que conjunto e não predicado correlacionado.** A forma anterior era
     * um `EXISTS ... OR (NOT EXISTS ... AND EXISTS ...)` no `WHERE`, avaliado
     * linha a linha sobre `MLTRANSACAO` inteira: o custo acompanhava o tamanho
     * da tabela, não o do condomínio. Medido em QA (2026‑08‑19), no install de
     * 91.629 transações — leituras lógicas, antes contra depois: agregados do
     * snapshot 648.388 → 3.394; `COUNT` das encomendas 647.603 → 2.556; página
     * de 1.000 encomendas 201.287 → 14.360. Num install sem transação alguma,
     * 1.124.962 → 22. Em produção a varredura passava dos 15 s do
     * `requestTimeout` padrão do driver, e o `QueryFailedError` derrubava tanto
     * o snapshot quanto a leitura de encomendas.
     *
     * Recebe o parâmetro do install duas vezes — um por ramo —, sempre como
     * placeholder, nunca como valor interpolado.
     */
    private static transactionScopeCte(install: string): string {
        return `
            WITH TX_INSTALL AS (
                SELECT L.IDTRANSACAO
                FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = L.IDMCM
                WHERE M.IDINSTALL = ${install}
                UNION
                SELECT T.IDTRANSACAO
                FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = UE.IDMCM
                JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDUSUARIODEST = UE.IDUSUARIO
                WHERE M.IDINSTALL = ${install}
                  AND NOT EXISTS (
                      SELECT 1 FROM MLLOCACAO L WITH(NOLOCK) WHERE L.IDTRANSACAO = T.IDTRANSACAO
                  )
            )
        `;
    }

    /**
     * "Pendente" é o complemento de `FINISHED_TRANSACTION_STATUSES` — o conjunto
     * de status encerrados já tipado no `ec010.types` e usado pelo próprio
     * `transaction.service.ts:277` do ews027.
     */
    private pendingPredicate(): string {
        return `T.STTRANSACAO IS NULL OR T.STTRANSACAO NOT IN (${LegacyImportReaderService.FINISHED_STATUSES})`;
    }

    /**
     * Traduz o `where` do filtro em condições parametrizadas.
     *
     * Só as colunas de `LIST_FILTER_COLUMNS` são aceitas e o valor **nunca** entra
     * no SQL: chave desconhecida é ignorada. Aceita escalar (`=`), array (`IN`) e
     * a forma serializada de `FindOperator` (`{ _type, _value }`), que é como o
     * `ILike`/`In` do TypeORM atravessa o message bus.
     */
    private buildListConditions(request: LegacyCondoListRequestInterface, params: unknown[]): string[] {

        const conditions: string[] = [];

        for (const [field, raw] of Object.entries(request?.where ?? {})) {
            const column = LegacyImportReaderService.LIST_FILTER_COLUMNS[field];
            if (!column) {
                this.logger.debug(`Filtro ignorado — coluna não filtrável no leitor: ${field}`);
                continue;
            }

            const operator = this.findOperator(raw);
            const value = operator ? (raw as any)._value : raw;

            if (Array.isArray(value)) {
                if (!value.length) continue;
                const placeholders = value.map((item) => {
                    params.push(item);
                    return `@${params.length - 1}`;
                });
                conditions.push(`${column} IN (${placeholders.join(', ')})`);
                continue;
            }

            params.push(value);
            const comparison = operator === 'like' || operator === 'ilike' ? 'LIKE' : '=';
            conditions.push(`${column} ${comparison} @${params.length - 1}`);
        }

        const status = request?.status ?? 'all';
        if (status === 'active' || status === 'inactive') {
            const comparison = status === 'active' ? '>' : '=';
            conditions.push(`(
                SELECT COUNT(*) FROM MLMCM M WITH(NOLOCK)
                WHERE M.IDINSTALL = I.IDINSTALL AND M.STMCM = 1
            ) ${comparison} 0`);
        }

        return conditions;
    }

    /** `_type` de um `FindOperator` serializado; `null` quando o valor é cru */
    private findOperator(value: unknown): string {
        const type = (value as any)?._type;
        return typeof type === 'string' ? type.toLowerCase() : null;
    }
}
