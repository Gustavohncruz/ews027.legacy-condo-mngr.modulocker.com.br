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
var AppBffRecipientService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffRecipientService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_read_interface_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface");
let AppBffRecipientService = AppBffRecipientService_1 = class AppBffRecipientService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffRecipientService_1.name);
    }
    async search(request) {
        const mcmIds = this.numericList(request.siteIds);
        if (!mcmIds.length)
            return { total: 0, recipients: [] };
        const total = await this.count(request, mcmIds);
        if (!request.quantity)
            return { total, recipients: [] };
        return { total, recipients: await this.page(request, mcmIds) };
    }
    async count(request, mcmIds) {
        const { sql, parameters } = this.candidates(request, mcmIds);
        const rows = await this.dataSource.query(`SELECT COUNT(*) QTD FROM ( ${sql} ) CANDIDATOS`, parameters);
        return Number(rows?.[0]?.QTD ?? 0);
    }
    async page(request, mcmIds) {
        const { sql, parameters } = this.candidates(request, mcmIds);
        const mcmList = this.inList(mcmIds, parameters.length);
        const states = AppBffRecipientService_1.DELIVERY_STATES.join(', ');
        const offset = parameters.length + mcmIds.length;
        const rows = await this.dataSource.query(`
            WITH CANDIDATOS AS ( ${sql} ),
            PAGINA AS (
                SELECT
                    U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, U.IDSTAPP,
                    CASE U.IDSTAPP WHEN 2 THEN 1 WHEN 1 THEN 2 ELSE 3 END STAPP,
                    CASE WHEN EXISTS (
                        SELECT 1
                        FROM MLTRANSACAO T WITH(NOLOCK)
                            JOIN MLLOCACAO L WITH(NOLOCK)
                                ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                               AND ( T.IDUSUARIODEST = U.IDUSUARIO )
                        WHERE T.STTRANSACAO IN (${states}) AND L.IDMCM IN (${mcmList})
                    ) THEN 1 ELSE 2 END ENCOMENDA
                FROM MLUSUARIO U WITH(NOLOCK)
                WHERE U.IDUSUARIO IN ( SELECT IDUSUARIO FROM CANDIDATOS )
            )
            SELECT PAGINA.*, (
                SELECT COUNT(*) FROM (
                    SELECT T.IDTRANSACAO
                    FROM MLTRANSACAO T WITH(NOLOCK)
                        JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                        JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                        JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                            ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                    WHERE T.STTRANSACAO IN (${states})
                      AND MD.IDMCM IN (${mcmList})
                      AND T.IDUSUARIODEST = PAGINA.IDUSUARIO

                    UNION

                    SELECT T.IDTRANSACAO
                    FROM MLTRANSACAO T WITH(NOLOCK)
                        JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                        JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                        JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                            ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                        JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                        JOIN MLCREDENCIAL C WITH(NOLOCK) ON ( T.IDTRANSACAO = C.IDTRANSACAO )
                    WHERE T.STTRANSACAO IN (${states})
                      AND MD.IDMCM IN (${mcmList})
                      AND C.IDUSUARIO = PAGINA.IDUSUARIO
                ) TX
            ) QTD
            FROM PAGINA
            ORDER BY ENCOMENDA, NMUSUARIO, STAPP
            OFFSET @${offset} ROWS FETCH NEXT @${offset + 1} ROWS ONLY
        `, [...parameters, ...mcmIds, request.offset, request.quantity]);
        const linhas = rows ?? [];
        const ids = linhas.map((row) => Number(row.IDUSUARIO));
        const porUsuario = await this.readComplementsOf(ids, mcmIds);
        const sitesPorUsuario = await this.readSitesOf(ids, mcmIds);
        return linhas.map((row) => this.toRecipient(row, porUsuario.get(Number(row.IDUSUARIO)) ?? [], sitesPorUsuario.get(Number(row.IDUSUARIO)) ?? []));
    }
    candidates(request, mcmIds) {
        const like = `%${request.search ?? ''}%`;
        const parameters = [like];
        const mcmList = this.inList(mcmIds, parameters.length);
        parameters.push(...mcmIds);
        const appStatus = this.numericList(request.appStatus);
        const statusFilter = appStatus.length
            ? `AND U.IDSTAPP IN (${this.inList(appStatus, parameters.length)})`
            : '';
        if (appStatus.length)
            parameters.push(...appStatus);
        const termo = `( U.NMUSUARIO LIKE @0 OR U.TELEFONE LIKE @0 OR CP.VLCOMPLEMENTO LIKE @0 )`;
        const sql = `
            SELECT DISTINCT U.IDUSUARIO
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM IN (${mcmList}) )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCOMPLEMENTO CP ON ( E.IDENDERECO = CP.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU
                    ON ( GU.IDUSUARIO = U.IDUSUARIO
                         AND ( GU.STUSUARIO = 0 OR GU.STUSUARIO = 3 OR GU.STUSUARIO IS NULL ) )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE ${termo} AND MD.IDMCM IN (${mcmList}) ${statusFilter}

            UNION

            SELECT DISTINCT U.IDUSUARIO
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM IN (${mcmList}) )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCOMPLEMENTO CP ON ( E.IDENDERECO = CP.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU
                    ON ( GU.IDUSUARIO = U.IDUSUARIO AND GU.STUSUARIO = 2 )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDMCM = MD.IDMCM )
                JOIN MLTRANSACAO T WITH(NOLOCK)
                    ON ( T.STTRANSACAO IN (${AppBffRecipientService_1.DELIVERY_STATES.join(', ')})
                         AND L.IDTRANSACAO = T.IDTRANSACAO
                         AND T.IDUSUARIODEST = U.IDUSUARIO )
            WHERE ${termo} AND MD.IDMCM IN (${mcmList}) ${statusFilter}
        `;
        return { sql, parameters };
    }
    toRecipient(row, complements, sites) {
        return {
            id: String(row.IDUSUARIO),
            name: String(row.NMUSUARIO ?? ''),
            phone: String(row.TELEFONE ?? ''),
            deliveryCount: Number(row.QTD ?? 0),
            appStatus: Number(row.IDSTAPP ?? 0),
            complements,
            sites,
        };
    }
    async readSitesOf(userIds, mcmIds) {
        const porUsuario = new Map();
        if (!userIds.length)
            return porUsuario;
        const usuarios = this.inList(userIds, 0);
        const mcmList = this.inList(mcmIds, userIds.length);
        const instalacoes = await this.dataSource.query(`
            SELECT DISTINCT GRUS.IDUSUARIO, I.IDSITE, I.DSINSTALL, I.IDINSTALL
            FROM MLINSTALL I
                JOIN MLMCM M ON ( I.IDINSTALL = M.IDINSTALL )
                JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GR ON ( GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS
                    ON ( GRUS.IDGRUPOUSUARIO = GR.IDGRUPOUSUARIO )
            WHERE GRUS.IDUSUARIO IN (${usuarios}) AND M.IDMCM IN (${mcmList})
        `, [...userIds, ...mcmIds]) ?? [];
        const idInstalls = [...new Set(instalacoes.map((site) => Number(site.IDINSTALL)))];
        const modulockers = await this.readSiteModulockersOf(userIds, idInstalls);
        for (const site of instalacoes) {
            const usuario = Number(site.IDUSUARIO);
            const lista = porUsuario.get(usuario) ?? [];
            lista.push({
                siteId: String(site.IDSITE ?? ''),
                siteDescription: String(site.DSINSTALL ?? ''),
                modulockers: modulockers.get(`${usuario}:${Number(site.IDINSTALL)}`) ?? [],
            });
            porUsuario.set(usuario, lista);
        }
        return porUsuario;
    }
    async readSiteModulockersOf(userIds, idInstalls) {
        const porChave = new Map();
        if (!idInstalls.length)
            return porChave;
        const usuarios = this.inList(userIds, 0);
        const installs = this.inList(idInstalls, userIds.length);
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                GRUS.IDUSUARIO, M.IDINSTALL,
                M.IDMCM, M.DSMCM, M.IDENDERECO, GRUS.STUSUARIO,
                E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, C.DSCIDADE, U.DSUF
            FROM MLMCM M
                JOIN MLENDERECO E ON ( M.IDENDERECO = E.IDENDERECO )
                JOIN MLCIDADE C ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLUF U ON ( U.IDUF = C.IDUF )
                JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GR ON ( GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS
                    ON ( GRUS.IDGRUPOUSUARIO = GR.IDGRUPOUSUARIO
                         AND ( GRUS.STUSUARIO IN (0, 2, 3) OR GRUS.STUSUARIO IS NULL )
                         AND GRUS.IDUSUARIO IN (${usuarios}) )
            WHERE M.IDINSTALL IN (${installs})
        `, [...userIds, ...idInstalls]) ?? [];
        for (const row of rows) {
            const chave = `${Number(row.IDUSUARIO)}:${Number(row.IDINSTALL)}`;
            const lista = porChave.get(chave) ?? [];
            lista.push({
                modulockerId: String(row.IDMCM),
                modulockerDescription: String(row.DSMCM ?? ''),
                addressId: String(row.IDENDERECO ?? ''),
                street: String(row.LOGRADOURO ?? ''),
                number: String(row.NUMERO ?? ''),
                district: String(row.BAIRRO ?? ''),
                zipCode: String(row.CEP ?? ''),
                city: String(row.DSCIDADE ?? ''),
                state: String(row.DSUF ?? ''),
                membership: Number(row.STUSUARIO ?? 0) === 4
                    ? app_bff_read_interface_1.AppBffMembership.Pending
                    : app_bff_read_interface_1.AppBffMembership.Active,
                status: Number(row.STUSUARIO ?? 0),
            });
            porChave.set(chave, lista);
        }
        return porChave;
    }
    async readComplementsOf(userIds, mcmIds) {
        const porUsuario = new Map();
        if (!userIds.length)
            return porUsuario;
        const userList = this.inList(userIds, 0);
        const mcmList = this.inList(mcmIds, userIds.length);
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                UE.IDUSUARIO,
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT
                    ON ( MCMT.IDMCM = UE.IDMCM AND MCMT.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO IN (${userList}) AND UE.IDMCM IN (${mcmList})
            ORDER BY UE.IDUSUARIO, MCMT.ORDEM
        `, [...userIds, ...mcmIds]);
        for (const row of rows ?? []) {
            const userId = Number(row.IDUSUARIO);
            const lista = porUsuario.get(userId) ?? [];
            lista.push({
                id: String(row.IDCOMPLEMENTO),
                kindId: String(row.IDTIPOCOMPLEMENTO),
                kindUuid: String(row.UUIDTIPOCOMPLEMENTO ?? ''),
                kindLabel: String(row.DSCOMPLEMENTO ?? ''),
                value: String(row.VLCOMPLEMENTO ?? ''),
                order: Number(row.ORDEM ?? 0),
            });
            porUsuario.set(userId, lista);
        }
        return porUsuario;
    }
    async readComplements(userId, mcmIds) {
        const mcmList = this.inList(mcmIds, 1);
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT
                    ON ( MCMT.IDMCM = UE.IDMCM AND MCMT.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO = @0 AND UE.IDMCM IN (${mcmList})
            ORDER BY MCMT.ORDEM
        `, [userId, ...mcmIds]);
        return (rows ?? []).map((row) => ({
            id: String(row.IDCOMPLEMENTO),
            kindId: String(row.IDTIPOCOMPLEMENTO),
            kindUuid: String(row.UUIDTIPOCOMPLEMENTO ?? ''),
            kindLabel: String(row.DSCOMPLEMENTO ?? ''),
            value: String(row.VLCOMPLEMENTO ?? ''),
            order: Number(row.ORDEM ?? 0),
        }));
    }
    numericList(values) {
        return (values ?? [])
            .flatMap((value) => String(value).split(','))
            .map((value) => Number(String(value).trim()))
            .filter((value) => Number.isInteger(value) && value > 0);
    }
    inList(values, from) {
        return values.map((_, index) => `@${from + index}`).join(', ');
    }
};
exports.AppBffRecipientService = AppBffRecipientService;
AppBffRecipientService.DELIVERY_STATES = [0, 4, 8, 14, 15, 16];
exports.AppBffRecipientService = AppBffRecipientService = AppBffRecipientService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffRecipientService);
//# sourceMappingURL=app-bff-recipient.service.js.map