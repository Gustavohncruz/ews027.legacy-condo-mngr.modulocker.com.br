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
var RegistryCatalogService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryCatalogService = exports.RegistryCatalogNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_registry_constants_1 = require("../../../constants/legacy-registry.constants");
const box_helper_1 = require("../../../helper/box.helper");
class RegistryCatalogNotFoundError extends Error {
}
exports.RegistryCatalogNotFoundError = RegistryCatalogNotFoundError;
let RegistryCatalogService = RegistryCatalogService_1 = class RegistryCatalogService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.catalogs = {
            'cities': () => this.cities(),
            'ufs': () => this.simple(`
            SELECT IDUF id, ISNULL(NULLIF(RTRIM(UF), ''), DSUF) name, DSUF description
            FROM MLUF WITH(NOLOCK) ORDER BY 2`),
            'integrators': () => this.integrators(),
            'statuses': () => this.simple(`SELECT IDSTMCM id, NOME name FROM MLSTMCM WITH(NOLOCK) ORDER BY IDSTMCM`),
            'protobuffers': () => this.simple(`SELECT IDSTPROTOBUFFER id, NOME name FROM MLSTPROTOBUFFER WITH(NOLOCK) ORDER BY NOME`),
            'partners': () => this.simple(`SELECT IDPARCEIRO id, DESCR name FROM MLPARCEIRO WITH(NOLOCK) ORDER BY IDPARCEIRO`),
            'modalities': () => this.simple(`SELECT IDMODALIDADE id, DESCR name FROM MLMODALIDADE WITH(NOLOCK) ORDER BY IDMODALIDADE`),
            'contract-types': () => this.simple(`SELECT IDTIPOCONTRATO id, DESCR name FROM MLTIPOCONTRATO WITH(NOLOCK) ORDER BY IDTIPOCONTRATO`),
            'concierge-types': () => this.simple(`SELECT IDTIPOPORTARIA id, DESCR name FROM MLTIPOPORTARIA WITH(NOLOCK) ORDER BY IDTIPOPORTARIA`),
            'complement-types': () => this.complementTypes(),
            'templates': () => this.templates(),
            'box-parameters': () => this.boxParameters(),
            'box-sizes': () => this.boxSizes(),
            'deliverers': async () => RegistryCatalogService_1.fixed(legacy_registry_constants_1.LEGACY_DELIVERER_OPTIONS),
            'siren-modes': async () => RegistryCatalogService_1.fixed(legacy_registry_constants_1.LEGACY_SIREN_MODE_OPTIONS),
            'regular-delivery-modes': async () => RegistryCatalogService_1.fixed(legacy_registry_constants_1.LEGACY_REGULAR_DELIVERY_MODE_OPTIONS),
            'yes-no': async () => RegistryCatalogService_1.fixed(legacy_registry_constants_1.LEGACY_YES_NO_OPTIONS),
        };
    }
    names() {
        return Object.keys(this.catalogs);
    }
    async read(name) {
        const catalog = this.catalogs[name];
        if (!catalog)
            throw new RegistryCatalogNotFoundError(`Catálogo ${name} não existe. Disponíveis: ${this.names().join(', ')}`);
        return catalog();
    }
    async simple(sql) {
        const rows = await this.dataSource.query(sql) ?? [];
        return rows.map((row) => ({ ...row, id: Number(row.id), name: row.name ?? '' }));
    }
    async cities() {
        const rows = await this.dataSource.query(`
            SELECT C.IDCIDADE, C.DSCIDADE, C.CODCIDADE, U.IDUF, U.UF
            FROM MLCIDADE C WITH(NOLOCK)
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            ORDER BY C.DSCIDADE
        `) ?? [];
        return rows.map((row) => ({
            id: Number(row.IDCIDADE),
            name: row.DSCIDADE ?? '',
            code: row.CODCIDADE ?? null,
            ufId: row.IDUF === null || row.IDUF === undefined ? null : Number(row.IDUF),
            uf: row.UF ?? '',
        }));
    }
    async integrators() {
        const rows = await this.dataSource.query(`
            SELECT IDINTEGRADOR, LOWER(CONVERT(VARCHAR(36), UUIDINTEGRADOR)) uuid, NMINTEGRADOR
            FROM MLINTEGRADOR WITH(NOLOCK)
            ORDER BY NMINTEGRADOR
        `) ?? [];
        return rows.map((row) => ({ id: Number(row.IDINTEGRADOR), uuid: row.uuid, name: row.NMINTEGRADOR ?? '' }));
    }
    async complementTypes() {
        const rows = await this.dataSource.query(`
            SELECT IDTIPOCOMPLEMENTO, LOWER(CONVERT(VARCHAR(36), UUIDTIPOCOMPLEMENTO)) uuid, DSCOMPLEMENTO
            FROM MLTIPOCOMPLEMENTO WITH(NOLOCK)
            ORDER BY DSCOMPLEMENTO
        `) ?? [];
        return rows.map((row) => ({ id: Number(row.IDTIPOCOMPLEMENTO), uuid: row.uuid, name: row.DSCOMPLEMENTO ?? '' }));
    }
    async templates() {
        const [templates, details] = await Promise.all([
            this.dataSource.query(`
                SELECT IDTEMPLATEBOX, DSTEMPLATEBOX, SKUTEMPLATEBOX
                FROM MLTEMPLATEBOX WITH(NOLOCK)
                ORDER BY DSTEMPLATEBOX
            `),
            this.dataSource.query(`
                SELECT D.IDTEMPLATEBOX, D.IDTEMPLATEBOXDETAIL, D.ORDEM, D.LINHA, D.COLUNA, D.CHANNEL, D.SLOT_INIC, D.SLOT_FIM,
                       D.IDTAMANHOBOX, T.DESCRICAO, D.IDPARAMETRO
                FROM MLTEMPLATEBOXDETAIL D WITH(NOLOCK)
                    LEFT JOIN MLTAMANHOBOX T WITH(NOLOCK) ON ( T.IDTAMANHOBOX = D.IDTAMANHOBOX )
                ORDER BY D.IDTEMPLATEBOX, D.ORDEM
            `),
        ]);
        const byTemplate = new Map();
        for (const row of details ?? []) {
            const id = Number(row.IDTEMPLATEBOX);
            if (!byTemplate.has(id))
                byTemplate.set(id, []);
            byTemplate.get(id).push({
                id: Number(row.IDTEMPLATEBOXDETAIL),
                order: RegistryCatalogService_1.number(row.ORDEM),
                row: RegistryCatalogService_1.number(row.LINHA),
                column: RegistryCatalogService_1.number(row.COLUNA),
                slotStart: RegistryCatalogService_1.number(row.SLOT_INIC),
                slotEnd: RegistryCatalogService_1.number(row.SLOT_FIM),
                channel: RegistryCatalogService_1.number(row.CHANNEL),
                size: { id: Number(row.IDTAMANHOBOX), name: row.DESCRICAO ?? '' },
                parameterId: RegistryCatalogService_1.number(row.IDPARAMETRO),
            });
        }
        return (templates ?? []).map((row) => ({
            id: Number(row.IDTEMPLATEBOX),
            name: row.DSTEMPLATEBOX ?? '',
            sku: row.SKUTEMPLATEBOX ?? null,
            boxes: byTemplate.get(Number(row.IDTEMPLATEBOX)) ?? [],
        }));
    }
    async boxParameters() {
        const rows = await this.dataSource.query(`
            SELECT IDPARAMETRO, DSPARAMETRO FROM MLPARAMETRO WITH(NOLOCK) ORDER BY IDPARAMETRO
        `) ?? [];
        return rows.map((row) => {
            const flags = (0, box_helper_1.flagsDeIdParametro)(Number(row.IDPARAMETRO));
            return {
                id: Number(row.IDPARAMETRO),
                name: row.DSPARAMETRO ?? '',
                handicap: flags.isHandi,
                reserved: flags.isRegularReservable,
                thermal: flags.isThermal,
            };
        });
    }
    async boxSizes() {
        const rows = await this.dataSource.query(`
            SELECT IDTAMANHOBOX, DESCRICAO, ALTURA, LARGURA, PROFUNDIDADE
            FROM MLTAMANHOBOX WITH(NOLOCK)
            ORDER BY IDTAMANHOBOX
        `) ?? [];
        return rows.map((row) => ({
            id: Number(row.IDTAMANHOBOX),
            name: row.DESCRICAO ?? '',
            height: RegistryCatalogService_1.number(row.ALTURA),
            width: RegistryCatalogService_1.number(row.LARGURA),
            depth: RegistryCatalogService_1.number(row.PROFUNDIDADE),
        }));
    }
    static fixed(options) {
        return Object.entries(options).map(([id, name]) => ({ id: Number(id), name }));
    }
    static number(value) {
        return value === null || value === undefined ? null : Number(value);
    }
};
exports.RegistryCatalogService = RegistryCatalogService;
exports.RegistryCatalogService = RegistryCatalogService = RegistryCatalogService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], RegistryCatalogService);
//# sourceMappingURL=registry-catalog.service.js.map