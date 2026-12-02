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
var CondoAdminCondoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminCondoService = exports.CondoAdminCondoRefusedError = exports.CondoAdminCondoNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
class CondoAdminCondoNotFoundError extends Error {
}
exports.CondoAdminCondoNotFoundError = CondoAdminCondoNotFoundError;
class CondoAdminCondoRefusedError extends Error {
}
exports.CondoAdminCondoRefusedError = CondoAdminCondoRefusedError;
let CondoAdminCondoService = CondoAdminCondoService_1 = class CondoAdminCondoService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async cities() {
        const rows = await this.dataSource.query(`
            SELECT C.IDCIDADE, C.DSCIDADE, U.UF
            FROM MLCIDADE C WITH(NOLOCK)
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            ORDER BY C.DSCIDADE
        `);
        return rows.map((row) => ({ id: Number(row.IDCIDADE), name: row.DSCIDADE ?? '', uf: row.UF ?? '' }));
    }
    async search(query, scopedCondoIds) {
        const offset = Math.max(0, Math.trunc(Number(query?.offset) || 0));
        const limit = Math.min(CondoAdminCondoService_1.MAX_PAGE, Math.max(1, Math.trunc(Number(query?.limit) || 20)));
        if (scopedCondoIds?.length === 0)
            return { info: { total: 0, size: 0, offset, limit }, data: [] };
        const params = [offset, limit];
        const scope = this.scopeClause(scopedCondoIds, params);
        let search = '1 = 1';
        const term = String(query?.search ?? '').trim();
        if (term) {
            params.push(`%${term}%`);
            const at = `@${params.length - 1}`;
            search = `( I.DSINSTALL LIKE ${at} OR I.IDSITE LIKE ${at} OR O.RAZAOSOCIAL LIKE ${at} OR O.CNPJ LIKE ${at} )`;
        }
        const rows = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) id, I.IDSITE, I.DSINSTALL, O.RAZAOSOCIAL, O.CNPJ,
                   ( SELECT COUNT(*) FROM MLMCM M WITH(NOLOCK) WHERE M.IDINSTALL = I.IDINSTALL ) mcmCount,
                   COUNT(*) OVER () total
            FROM MLINSTALL I WITH(NOLOCK)
                LEFT JOIN MLOWNER O WITH(NOLOCK) ON ( O.IDOWNER = I.IDOWNER )
            WHERE ${scope} AND ${search}
            ORDER BY I.DSINSTALL, I.IDINSTALL
            OFFSET @0 ROWS FETCH NEXT @1 ROWS ONLY
        `, params) ?? [];
        return {
            info: { total: Number(rows[0]?.total ?? 0), size: rows.length, offset, limit },
            data: rows.map((row) => ({
                id: row.id,
                site: row.IDSITE ?? '',
                description: row.DSINSTALL ?? '',
                razaoSocial: row.RAZAOSOCIAL ?? '',
                cnpj: row.CNPJ ?? '',
                mcmCount: Number(row.mcmCount ?? 0),
            })),
        };
    }
    async find(uuid, scopedCondoIds) {
        const condo = await this.findCondo(uuid, scopedCondoIds);
        const mcms = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) id, M.SNMCM, M.DSMCM, M.OBS, M.ETIQUETAMCM, M.STMCM,
                   M.CAHTAVALIDITYMIN, M.APROVACAOAUTOMATICA, M.ENABLEOFFLINEPICKUP, M.FLBLOCKCADEIRANTE,
                   M.LAT, M.LON, M.DHINSTALACAO, M.DHATIVACAO, M.DHDESINSTALACAO,
                   E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, E.IDCIDADE, C.DSCIDADE, U.UF
            FROM MLMCM M WITH(NOLOCK)
                LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            WHERE M.IDINSTALL = @0
            ORDER BY M.DSMCM, M.IDMCM
        `, [Number(condo.IDINSTALL)]) ?? [];
        const number = (value) => (value === null || value === undefined ? null : Number(value));
        return {
            id: condo.id,
            site: condo.IDSITE ?? '',
            description: condo.DSINSTALL ?? '',
            razaoSocial: condo.RAZAOSOCIAL ?? '',
            cnpj: condo.CNPJ ?? '',
            modulockers: mcms.map((row) => ({
                id: row.id,
                mlSN: row.SNMCM ?? '',
                description: row.DSMCM ?? '',
                notes: row.OBS ?? '',
                label: row.ETIQUETAMCM ?? '',
                state: Number(row.STMCM ?? 0),
                cahtaValidityMinutes: number(row.CAHTAVALIDITYMIN),
                automaticApprove: Number(row.APROVACAOAUTOMATICA) === 1,
                offlinePickup: Number(row.ENABLEOFFLINEPICKUP) === 1,
                blockHandicap: Number(row.FLBLOCKCADEIRANTE) === 1,
                latitude: number(row.LAT),
                longitude: number(row.LON),
                installedAt: row.DHINSTALACAO ?? null,
                activatedAt: row.DHATIVACAO ?? null,
                uninstalledAt: row.DHDESINSTALACAO ?? null,
                address: {
                    street: row.LOGRADOURO ?? '',
                    number: row.NUMERO ?? '',
                    complement: row.COMPLEMENTO ?? '',
                    district: row.BAIRRO ?? '',
                    zipCode: (row.CEP ?? '').trim(),
                    cityId: number(row.IDCIDADE),
                    city: row.DSCIDADE ?? '',
                    uf: row.UF ?? '',
                },
            })),
        };
    }
    async updateCondo(uuid, changes, scopedCondoIds) {
        const condo = await this.findCondo(uuid, scopedCondoIds);
        const install = this.assignments(CondoAdminCondoService_1.CONDO_COLUMNS, changes);
        const owner = this.assignments(CondoAdminCondoService_1.OWNER_COLUMNS, changes);
        if (owner.columns.length && !condo.IDOWNER)
            throw new CondoAdminCondoRefusedError('O condomínio não tem proprietário cadastrado');
        await this.dataSource.transaction(async (tx) => {
            if (install.columns.length)
                await this.apply(tx, 'MLINSTALL', 'IDINSTALL', Number(condo.IDINSTALL), install);
            if (owner.columns.length)
                await this.apply(tx, 'MLOWNER', 'IDOWNER', Number(condo.IDOWNER), owner);
        });
    }
    async updateModulocker(uuid, uuidMcm, changes, scopedCondoIds) {
        const condo = await this.findCondo(uuid, scopedCondoIds);
        const [mcm] = await this.dataSource.query(`
            SELECT IDMCM, IDENDERECO FROM MLMCM WITH(NOLOCK)
            WHERE IDINSTALL = @0 AND LOWER(CONVERT(VARCHAR(36), UUIDMCM)) = @1
        `, [Number(condo.IDINSTALL), String(uuidMcm ?? '').toLowerCase()]) ?? [];
        if (!mcm)
            throw new CondoAdminCondoNotFoundError('Modulocker não localizado');
        const fields = this.assignments(CondoAdminCondoService_1.MCM_COLUMNS, changes);
        const address = this.assignments(CondoAdminCondoService_1.ADDRESS_COLUMNS, changes?.address ?? {});
        if (changes?.address?.cityId !== undefined)
            await this.requireCity(changes.address.cityId);
        await this.dataSource.transaction(async (tx) => {
            if (address.columns.length) {
                if (mcm.IDENDERECO) {
                    await this.apply(tx, 'MLENDERECO', 'IDENDERECO', Number(mcm.IDENDERECO), address);
                }
                else {
                    if (changes.address.cityId === undefined)
                        throw new CondoAdminCondoRefusedError('O modulocker ainda não tem endereço: informe a cidade');
                    const [created] = await tx.query(`
                        INSERT INTO MLENDERECO ( ${address.columns.join(', ')} ) VALUES ( ${address.columns.map((_, i) => `@${i}`).join(', ')} );
                        SELECT CAST(SCOPE_IDENTITY() AS INT) IDENDERECO;
                    `, address.values);
                    fields.columns.push('IDENDERECO');
                    fields.values.push(Number(created.IDENDERECO));
                }
            }
            if (fields.columns.length)
                await this.apply(tx, 'MLMCM', 'IDMCM', Number(mcm.IDMCM), fields);
        });
    }
    async requireCity(cityId) {
        const [city] = await this.dataSource.query(`
            SELECT 1 found FROM MLCIDADE WITH(NOLOCK) WHERE IDCIDADE = @0
        `, [cityId]) ?? [];
        if (!city)
            throw new CondoAdminCondoRefusedError('Cidade não localizada');
    }
    assignments(map, changes) {
        const columns = [];
        const values = [];
        for (const field of Object.keys(map)) {
            if (changes?.[field] === undefined)
                continue;
            const [column, convert] = map[field];
            columns.push(column);
            values.push(convert(changes[field]));
        }
        return { columns, values };
    }
    async apply(tx, table, key, id, set) {
        const assignments = set.columns.map((column, index) => `${column} = @${index}`).join(', ');
        await tx.query(`
            UPDATE ${table} SET ${assignments} WHERE ${key} = @${set.columns.length}
        `, [...set.values, id]);
    }
    async findCondo(uuid, scopedCondoIds) {
        if (scopedCondoIds?.length === 0)
            throw new CondoAdminCondoNotFoundError('Condomínio não localizado');
        const params = [String(uuid ?? '').toLowerCase()];
        const scope = this.scopeClause(scopedCondoIds, params);
        const [row] = await this.dataSource.query(`
            SELECT I.IDINSTALL, I.IDOWNER, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) id, I.IDSITE, I.DSINSTALL,
                   O.RAZAOSOCIAL, O.CNPJ
            FROM MLINSTALL I WITH(NOLOCK)
                LEFT JOIN MLOWNER O WITH(NOLOCK) ON ( O.IDOWNER = I.IDOWNER )
            WHERE LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) = @0 AND ${scope}
        `, params) ?? [];
        if (!row)
            throw new CondoAdminCondoNotFoundError('Condomínio não localizado');
        return row;
    }
    scopeClause(scopedCondoIds, params) {
        if (!scopedCondoIds)
            return '1 = 1';
        const placeholders = scopedCondoIds.map((condoId) => {
            params.push(String(condoId).toLowerCase());
            return `@${params.length - 1}`;
        });
        return `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
    }
    static text(value, max, field) {
        if (typeof value !== 'string' || value.length > max)
            throw new CondoAdminCondoRefusedError(`${field} precisa ser texto de até ${max} caracteres`);
        return value;
    }
    static cnpj(value) {
        const cnpj = String(value ?? '').replace(/[.\/\-\s]/g, '').toUpperCase();
        if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj))
            throw new CondoAdminCondoRefusedError('cnpj precisa ter 14 posições, as duas últimas em dígito');
        return cnpj;
    }
    static digits(value, length, field, allowEmpty = false) {
        const digits = String(value ?? '').replace(/\D/g, '');
        if (digits.length !== length && !(allowEmpty && digits.length === 0))
            throw new CondoAdminCondoRefusedError(`${field} precisa ter ${length} dígitos`);
        return digits;
    }
    static flag(value) {
        if (typeof value !== 'boolean')
            throw new CondoAdminCondoRefusedError('Indicador precisa ser verdadeiro ou falso');
        return value ? 1 : 0;
    }
    static coordinate(value, limit, field) {
        if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit)
            throw new CondoAdminCondoRefusedError(`${field} precisa estar entre -${limit} e ${limit}`);
        return value;
    }
};
exports.CondoAdminCondoService = CondoAdminCondoService;
CondoAdminCondoService.MAX_PAGE = 100;
CondoAdminCondoService.CONDO_COLUMNS = {
    site: ['IDSITE', (value) => CondoAdminCondoService_1.text(value, 32, 'site')],
    description: ['DSINSTALL', (value) => CondoAdminCondoService_1.text(value, 150, 'description')],
};
CondoAdminCondoService.OWNER_COLUMNS = {
    razaoSocial: ['RAZAOSOCIAL', (value) => CondoAdminCondoService_1.text(value, 100, 'razaoSocial')],
    cnpj: ['CNPJ', CondoAdminCondoService_1.cnpj],
};
CondoAdminCondoService.MCM_COLUMNS = {
    description: ['DSMCM', (value) => CondoAdminCondoService_1.text(value, 50, 'description')],
    notes: ['OBS', (value) => CondoAdminCondoService_1.text(value, 200, 'notes')],
    label: ['ETIQUETAMCM', (value) => CondoAdminCondoService_1.text(value, 50, 'label')],
    cahtaValidityMinutes: ['CAHTAVALIDITYMIN', (value) => {
            if (!Number.isInteger(value) || value <= 0)
                throw new CondoAdminCondoRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
            return value;
        }],
    automaticApprove: ['APROVACAOAUTOMATICA', CondoAdminCondoService_1.flag],
    offlinePickup: ['ENABLEOFFLINEPICKUP', CondoAdminCondoService_1.flag],
    blockHandicap: ['FLBLOCKCADEIRANTE', CondoAdminCondoService_1.flag],
    latitude: ['LAT', (value) => CondoAdminCondoService_1.coordinate(value, 90, 'latitude')],
    longitude: ['LON', (value) => CondoAdminCondoService_1.coordinate(value, 180, 'longitude')],
};
CondoAdminCondoService.ADDRESS_COLUMNS = {
    street: ['LOGRADOURO', (value) => CondoAdminCondoService_1.text(value, 100, 'street')],
    number: ['NUMERO', (value) => CondoAdminCondoService_1.text(value, 10, 'number')],
    complement: ['COMPLEMENTO', (value) => CondoAdminCondoService_1.text(value, 30, 'complement')],
    district: ['BAIRRO', (value) => CondoAdminCondoService_1.text(value, 40, 'district')],
    zipCode: ['CEP', (value) => CondoAdminCondoService_1.digits(value, 8, 'zipCode', true)],
    cityId: ['IDCIDADE', (value) => {
            if (!Number.isInteger(value))
                throw new CondoAdminCondoRefusedError('cityId inválido');
            return value;
        }],
};
exports.CondoAdminCondoService = CondoAdminCondoService = CondoAdminCondoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], CondoAdminCondoService);
//# sourceMappingURL=condo-admin-condo.service.js.map