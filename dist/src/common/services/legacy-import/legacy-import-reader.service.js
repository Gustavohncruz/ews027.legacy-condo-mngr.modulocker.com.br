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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var LegacyImportReaderService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyImportReaderService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../constants/database-con-names");
const appError_1 = require("../../exceptions/appError");
const transaction_types_1 = require("../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types");
const legacy_condo_snapshot_assembler_1 = require("./assemblers/legacy-condo-snapshot.assembler");
const legacy_delivery_page_assembler_1 = require("./assemblers/legacy-delivery-page.assembler");
const legacy_settings_assembler_1 = require("./assemblers/legacy-settings.assembler");
let LegacyImportReaderService = LegacyImportReaderService_1 = class LegacyImportReaderService {
    constructor(dataSource, snapshotAssembler, settingsAssembler, deliveryPageAssembler) {
        this.dataSource = dataSource;
        this.snapshotAssembler = snapshotAssembler;
        this.settingsAssembler = settingsAssembler;
        this.deliveryPageAssembler = deliveryPageAssembler;
        this.logger = new common_1.Logger(LegacyImportReaderService_1.name);
    }
    async listCondos(request) {
        const offset = Math.max(0, Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request?.offset) ?? 0));
        const limit = Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request?.limit)) > 0 ? Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request.limit)) : 1000;
        const params = [];
        const conditions = this.buildListConditions(request, params);
        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const [{ total }] = await this.dataSource.query(`
            SELECT COUNT(*) total
            FROM MLINSTALL I WITH(NOLOCK)
            LEFT JOIN MLOWNER O WITH(NOLOCK) ON O.IDOWNER = I.IDOWNER
            ${where}
        `, params);
        const rows = await this.dataSource.query(`
            ${LegacyImportReaderService_1.LAST_TRANSACTION_CTE}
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
                total: (0, legacy_condo_snapshot_assembler_1.toNumber)(total) ?? 0,
                size: rows.length,
                offset,
                limit,
            },
            data: rows.map((row) => ({
                id: (0, legacy_condo_snapshot_assembler_1.toText)(row.id),
                site: (0, legacy_condo_snapshot_assembler_1.toText)(row.site),
                cnpj: (0, legacy_condo_snapshot_assembler_1.toText)(row.cnpj) ?? '',
                razaoSocial: (0, legacy_condo_snapshot_assembler_1.toText)(row.razaoSocial) ?? '',
                description: (0, legacy_condo_snapshot_assembler_1.toText)(row.description),
                mcmCount: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.mcmCount) ?? 0,
                userCount: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.userCount) ?? 0,
                activeMcmCount: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.activeMcmCount) ?? 0,
                businessModel: (0, legacy_condo_snapshot_assembler_1.toNumber)(row.businessModel) ?? 0,
                lastTransactionAt: row.lastTransactionAt ? new Date(row.lastTransactionAt).toISOString() : null,
            })),
        };
    }
    async buildSnapshot(uuidInstall) {
        const header = await this.resolveInstall(uuidInstall);
        const idInstall = (0, legacy_condo_snapshot_assembler_1.toNumber)(header.idInstall);
        const [unitKinds, modulockers, unitValues, residents, businessModels, logicalUnits, operationalSettings, mcmSettings, stats,] = await Promise.all([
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
    async readDeliveries(request) {
        const header = await this.resolveInstall(request?.uuidInstall);
        const idInstall = (0, legacy_condo_snapshot_assembler_1.toNumber)(header.idInstall);
        const offset = Math.max(0, Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request?.offset) ?? 0));
        const limit = Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request?.limit)) > 0 ? Math.floor((0, legacy_condo_snapshot_assembler_1.toNumber)(request.limit)) : 1000;
        const params = [idInstall];
        const conditions = [];
        if (request?.since) {
            params.push(new Date(request.since));
            conditions.push(`T.DHTRANSACAO >= @${params.length - 1}`);
        }
        if (request?.sinceStatusChange) {
            params.push(new Date(request.sinceStatusChange));
            conditions.push(`T.DTSTTRANSACAO >= @${params.length - 1}`);
        }
        if (request?.onlyPending)
            conditions.push(`(${this.pendingPredicate()})`);
        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const [{ total }] = await this.dataSource.query(`
            ${LegacyImportReaderService_1.transactionScopeCte('@0')}
            SELECT COUNT(*) total
            FROM TX_INSTALL
            JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDTRANSACAO = TX_INSTALL.IDTRANSACAO
            ${where}
        `, params);
        const rows = await this.dataSource.query(`
            ${LegacyImportReaderService_1.transactionScopeCte('@0')}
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
        const logs = await this.readTransactionLogs(rows.map((row) => (0, legacy_condo_snapshot_assembler_1.toNumber)(row.idTransacao)));
        return this.deliveryPageAssembler.assemble({ ...request, offset, limit }, (0, legacy_condo_snapshot_assembler_1.toNumber)(total) ?? 0, rows, logs);
    }
    async resolveInstall(uuidInstall) {
        if (!uuidInstall)
            throw new appError_1.AppError('uuidInstall é obrigatório', 400);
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
        if (!header)
            throw new appError_1.AppError(`Condomínio legado não encontrado para o UUIDINSTALL: ${uuidInstall}`, 404);
        return header;
    }
    readUnitKinds(idInstall) {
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
    readModulockers(idInstall) {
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
    readUnitValues(idInstall) {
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
    readResidents(idInstall) {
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
    readBusinessModels() {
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
    readLogicalUnits(idInstall) {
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
    readOperationalSettings(idInstall) {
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
    readMcmSettings(idInstall) {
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
    async readStats(idInstall) {
        const [stats] = await this.dataSource.query(`
            ${LegacyImportReaderService_1.transactionScopeCte('@0')}
            SELECT
                COUNT(*) deliveriesTotal,
                SUM(CASE WHEN ${this.pendingPredicate()} THEN 1 ELSE 0 END) deliveriesPending,
                MAX(T.DHTRANSACAO) lastTransactionAt
            FROM TX_INSTALL
            JOIN MLTRANSACAO T WITH(NOLOCK) ON T.IDTRANSACAO = TX_INSTALL.IDTRANSACAO
        `, [idInstall]);
        return stats;
    }
    async readTransactionLogs(idTransacoes) {
        if (!idTransacoes.length)
            return [];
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
    locacaoOuterApply() {
        return `
            OUTER APPLY (
                SELECT TOP 1 L.IDLOCACAO, L.IDMCM, L.IDBOX, L.DHINICIO, L.DHFIM
                FROM MLLOCACAO L WITH(NOLOCK)
                WHERE L.IDTRANSACAO = T.IDTRANSACAO
                ORDER BY L.IDLOCACAO
            ) LOC
        `;
    }
    static transactionScopeCte(install) {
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
    pendingPredicate() {
        return `T.STTRANSACAO IS NULL OR T.STTRANSACAO NOT IN (${LegacyImportReaderService_1.FINISHED_STATUSES})`;
    }
    buildListConditions(request, params) {
        const conditions = [];
        for (const [field, raw] of Object.entries(request?.where ?? {})) {
            const column = LegacyImportReaderService_1.LIST_FILTER_COLUMNS[field];
            if (!column) {
                this.logger.debug(`Filtro ignorado — coluna não filtrável no leitor: ${field}`);
                continue;
            }
            const operator = this.findOperator(raw);
            const value = operator ? raw._value : raw;
            if (Array.isArray(value)) {
                if (!value.length)
                    continue;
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
    findOperator(value) {
        const type = value?._type;
        return typeof type === 'string' ? type.toLowerCase() : null;
    }
};
exports.LegacyImportReaderService = LegacyImportReaderService;
LegacyImportReaderService.LIST_FILTER_COLUMNS = {
    id: 'I.UUIDINSTALL',
    site: 'I.IDSITE',
    description: 'I.DSINSTALL',
};
LegacyImportReaderService.FINISHED_STATUSES = [...transaction_types_1.FINISHED_TRANSACTION_STATUSES].join(', ');
LegacyImportReaderService.LAST_TRANSACTION_CTE = `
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
exports.LegacyImportReaderService = LegacyImportReaderService = LegacyImportReaderService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        legacy_condo_snapshot_assembler_1.LegacyCondoSnapshotAssembler,
        legacy_settings_assembler_1.LegacySettingsAssembler,
        legacy_delivery_page_assembler_1.LegacyDeliveryPageAssembler])
], LegacyImportReaderService);
//# sourceMappingURL=legacy-import-reader.service.js.map