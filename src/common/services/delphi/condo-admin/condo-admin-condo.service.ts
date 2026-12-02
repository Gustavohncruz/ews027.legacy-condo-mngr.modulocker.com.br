import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, EntityManager } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";

/** O condomínio ou o modulocker não existem, ou não são do escopo de quem pediu. */
export class CondoAdminCondoNotFoundError extends Error {}

/** O corpo não serve: CNPJ, CEP, coordenada ou cidade inválidos. */
export class CondoAdminCondoRefusedError extends Error {}

export interface CondoAdminCondoChanges {
    site?: string;
    description?: string;
    razaoSocial?: string;
    cnpj?: string;
}

export interface CondoAdminAddressChanges {
    street?: string;
    number?: string;
    complement?: string;
    district?: string;
    zipCode?: string;
    cityId?: number;
}

export interface CondoAdminModulockerChanges {
    description?: string;
    notes?: string;
    label?: string;
    cahtaValidityMinutes?: number;
    automaticApprove?: boolean;
    offlinePickup?: boolean;
    blockHandicap?: boolean;
    latitude?: number;
    longitude?: number;
    address?: CondoAdminAddressChanges;
}

export interface CondoAdminCondoPage {
    info: { total: number; size: number; offset: number; limit: number };
    data: Array<Record<string, unknown>>;
}

/** Coluna de destino e conversão de cada campo alterável. */
type ColumnMap<T> = { [K in keyof T]?: [string, (value: T[K]) => unknown] };

/**
 * O cadastro dos condomínios que ainda estão no Delphi, para a gestão do
 * condomínio.
 *
 * Na modelagem, o condomínio é o `MLINSTALL`, a razão social e o CNPJ são do
 * `MLOWNER` dele, e o endereço e as coordenadas são de cada modulocker
 * (`MLMCM.IDENDERECO` → `MLENDERECO` → `MLCIDADE` → `MLUF`, `LAT`, `LON`). Os
 * campos alteráveis são os que o MCMManut edita na ficha do modulocker, mais
 * as coordenadas, que no Delphi só o instalador grava. Os técnicos (IP, UID,
 * SEED, CONNID, broker, status) ficam só na leitura ou fora dela.
 *
 * O `UPDATE` leva **só as colunas que vieram no corpo**: os gatilhos de
 * `MLMCM` e `MLINSTALL` reagem a `IF UPDATE(coluna)`, que é verdadeiro sempre
 * que a coluna está no `SET`, mesmo com o mesmo valor. `ModifyMLMCM` pede ao
 * equipamento que releia a memória quando muda descrição, endereço ou
 * aprovação automática, e enfileira o aviso de usuários quando muda o
 * bloqueio de cadeirante.
 */
@Injectable()
export class CondoAdminCondoService {

    private static readonly MAX_PAGE = 100;

    private static readonly CONDO_COLUMNS: ColumnMap<CondoAdminCondoChanges> = {
        site: ['IDSITE', (value) => CondoAdminCondoService.text(value, 32, 'site')],
        description: ['DSINSTALL', (value) => CondoAdminCondoService.text(value, 150, 'description')],
    };

    private static readonly OWNER_COLUMNS: ColumnMap<CondoAdminCondoChanges> = {
        razaoSocial: ['RAZAOSOCIAL', (value) => CondoAdminCondoService.text(value, 100, 'razaoSocial')],
        cnpj: ['CNPJ', CondoAdminCondoService.cnpj],
    };

    private static readonly MCM_COLUMNS: ColumnMap<CondoAdminModulockerChanges> = {
        description: ['DSMCM', (value) => CondoAdminCondoService.text(value, 50, 'description')],
        notes: ['OBS', (value) => CondoAdminCondoService.text(value, 200, 'notes')],
        label: ['ETIQUETAMCM', (value) => CondoAdminCondoService.text(value, 50, 'label')],
        cahtaValidityMinutes: ['CAHTAVALIDITYMIN', (value) => {
            if (!Number.isInteger(value) || value <= 0)
                throw new CondoAdminCondoRefusedError('cahtaValidityMinutes precisa ser um inteiro positivo');
            return value;
        }],
        automaticApprove: ['APROVACAOAUTOMATICA', CondoAdminCondoService.flag],
        offlinePickup: ['ENABLEOFFLINEPICKUP', CondoAdminCondoService.flag],
        blockHandicap: ['FLBLOCKCADEIRANTE', CondoAdminCondoService.flag],
        latitude: ['LAT', (value) => CondoAdminCondoService.coordinate(value, 90, 'latitude')],
        longitude: ['LON', (value) => CondoAdminCondoService.coordinate(value, 180, 'longitude')],
    };

    private static readonly ADDRESS_COLUMNS: ColumnMap<CondoAdminAddressChanges> = {
        street: ['LOGRADOURO', (value) => CondoAdminCondoService.text(value, 100, 'street')],
        number: ['NUMERO', (value) => CondoAdminCondoService.text(value, 10, 'number')],
        complement: ['COMPLEMENTO', (value) => CondoAdminCondoService.text(value, 30, 'complement')],
        district: ['BAIRRO', (value) => CondoAdminCondoService.text(value, 40, 'district')],
        zipCode: ['CEP', (value) => CondoAdminCondoService.digits(value, 8, 'zipCode', true)],
        cityId: ['IDCIDADE', (value) => {
            if (!Number.isInteger(value)) throw new CondoAdminCondoRefusedError('cityId inválido');
            return value;
        }],
    };

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /** As cidades que a base conhece; o endereço só aceita uma delas. */
    async cities(): Promise<Array<{ id: number; name: string; uf: string }>> {

        const rows = await this.dataSource.query(`
            SELECT C.IDCIDADE, C.DSCIDADE, U.UF
            FROM MLCIDADE C WITH(NOLOCK)
                LEFT JOIN MLUF U WITH(NOLOCK) ON ( U.IDUF = C.IDUF )
            ORDER BY C.DSCIDADE
        `);

        return rows.map((row) => ({ id: Number(row.IDCIDADE), name: row.DSCIDADE ?? '', uf: row.UF ?? '' }));
    }

    /**
     * @param scopedCondoIds `undefined` é ausência de escopo (backoffice);
     *        `[]` é gestor sem condomínio nenhum, e o resultado é página vazia.
     */
    async search(
        query: { search?: string; offset?: number; limit?: number },
        scopedCondoIds?: string[],
    ): Promise<CondoAdminCondoPage> {

        const offset = Math.max(0, Math.trunc(Number(query?.offset) || 0));
        const limit = Math.min(CondoAdminCondoService.MAX_PAGE, Math.max(1, Math.trunc(Number(query?.limit) || 20)));

        if (scopedCondoIds?.length === 0)
            return { info: { total: 0, size: 0, offset, limit }, data: [] };

        const params: unknown[] = [offset, limit];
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

    async find(uuid: string, scopedCondoIds?: string[]) {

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

        const number = (value: unknown) => (value === null || value === undefined ? null : Number(value));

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

    /** `site` e `description` vão para o `MLINSTALL`; `razaoSocial` e `cnpj`, para o `MLOWNER` dele. */
    async updateCondo(uuid: string, changes: CondoAdminCondoChanges, scopedCondoIds?: string[]): Promise<void> {

        const condo = await this.findCondo(uuid, scopedCondoIds);

        const install = this.assignments(CondoAdminCondoService.CONDO_COLUMNS, changes);
        const owner = this.assignments(CondoAdminCondoService.OWNER_COLUMNS, changes);

        if (owner.columns.length && !condo.IDOWNER)
            throw new CondoAdminCondoRefusedError('O condomínio não tem proprietário cadastrado');

        await this.dataSource.transaction(async (tx) => {

            if (install.columns.length)
                await this.apply(tx, 'MLINSTALL', 'IDINSTALL', Number(condo.IDINSTALL), install);

            if (owner.columns.length)
                await this.apply(tx, 'MLOWNER', 'IDOWNER', Number(condo.IDOWNER), owner);
        });
    }

    /**
     * O endereço é alterado no próprio registro do modulocker. Sem endereço
     * ainda, um novo é criado — e aí a cidade é obrigatória, como na base.
     */
    async updateModulocker(
        uuid: string,
        uuidMcm: string,
        changes: CondoAdminModulockerChanges,
        scopedCondoIds?: string[],
    ): Promise<void> {

        const condo = await this.findCondo(uuid, scopedCondoIds);

        const [mcm] = await this.dataSource.query(`
            SELECT IDMCM, IDENDERECO FROM MLMCM WITH(NOLOCK)
            WHERE IDINSTALL = @0 AND LOWER(CONVERT(VARCHAR(36), UUIDMCM)) = @1
        `, [Number(condo.IDINSTALL), String(uuidMcm ?? '').toLowerCase()]) ?? [];

        if (!mcm) throw new CondoAdminCondoNotFoundError('Modulocker não localizado');

        const fields = this.assignments(CondoAdminCondoService.MCM_COLUMNS, changes);
        const address = this.assignments(CondoAdminCondoService.ADDRESS_COLUMNS, changes?.address ?? {});

        if (changes?.address?.cityId !== undefined) await this.requireCity(changes.address.cityId);

        await this.dataSource.transaction(async (tx) => {

            if (address.columns.length) {

                if (mcm.IDENDERECO) {
                    await this.apply(tx, 'MLENDERECO', 'IDENDERECO', Number(mcm.IDENDERECO), address);
                } else {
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

    private async requireCity(cityId: number): Promise<void> {

        const [city] = await this.dataSource.query(`
            SELECT 1 found FROM MLCIDADE WITH(NOLOCK) WHERE IDCIDADE = @0
        `, [cityId]) ?? [];

        if (!city) throw new CondoAdminCondoRefusedError('Cidade não localizada');
    }

    private assignments<T>(map: ColumnMap<T>, changes: T): { columns: string[]; values: unknown[] } {

        const columns: string[] = [];
        const values: unknown[] = [];

        for (const field of Object.keys(map) as Array<keyof T>) {

            if (changes?.[field] === undefined) continue;

            const [column, convert] = map[field];
            columns.push(column);
            values.push(convert(changes[field]));
        }

        return { columns, values };
    }

    private async apply(
        tx: EntityManager,
        table: string,
        key: string,
        id: number,
        set: { columns: string[]; values: unknown[] },
    ): Promise<void> {

        const assignments = set.columns.map((column, index) => `${column} = @${index}`).join(', ');

        await tx.query(`
            UPDATE ${table} SET ${assignments} WHERE ${key} = @${set.columns.length}
        `, [...set.values, id]);
    }

    private async findCondo(uuid: string, scopedCondoIds?: string[]) {

        if (scopedCondoIds?.length === 0) throw new CondoAdminCondoNotFoundError('Condomínio não localizado');

        const params: unknown[] = [String(uuid ?? '').toLowerCase()];
        const scope = this.scopeClause(scopedCondoIds, params);

        const [row] = await this.dataSource.query(`
            SELECT I.IDINSTALL, I.IDOWNER, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) id, I.IDSITE, I.DSINSTALL,
                   O.RAZAOSOCIAL, O.CNPJ
            FROM MLINSTALL I WITH(NOLOCK)
                LEFT JOIN MLOWNER O WITH(NOLOCK) ON ( O.IDOWNER = I.IDOWNER )
            WHERE LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) = @0 AND ${scope}
        `, params) ?? [];

        if (!row) throw new CondoAdminCondoNotFoundError('Condomínio não localizado');

        return row;
    }

    /** Sem escopo — o backoffice — a cláusula é verdadeira, e não ausente. */
    private scopeClause(scopedCondoIds: string[] | undefined, params: unknown[]): string {

        if (!scopedCondoIds) return '1 = 1';

        const placeholders = scopedCondoIds.map((condoId) => {
            params.push(String(condoId).toLowerCase());
            return `@${params.length - 1}`;
        });

        return `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
    }

    private static text(value: unknown, max: number, field: string): string {

        if (typeof value !== 'string' || value.length > max)
            throw new CondoAdminCondoRefusedError(`${field} precisa ser texto de até ${max} caracteres`);

        return value;
    }

    /**
     * Sem pontuação, como a base guarda. O CNPJ pode ser alfanumérico — doze
     * posições de letra ou dígito e dois dígitos verificadores —, e a base já
     * tem proprietários assim.
     */
    private static cnpj(value: unknown): string {

        const cnpj = String(value ?? '').replace(/[.\/\-\s]/g, '').toUpperCase();

        if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj))
            throw new CondoAdminCondoRefusedError('cnpj precisa ter 14 posições, as duas últimas em dígito');

        return cnpj;
    }

    /** O CEP vai só com os dígitos, como a base guarda. */
    private static digits(value: unknown, length: number, field: string, allowEmpty = false): string {

        const digits = String(value ?? '').replace(/\D/g, '');

        if (digits.length !== length && !(allowEmpty && digits.length === 0))
            throw new CondoAdminCondoRefusedError(`${field} precisa ter ${length} dígitos`);

        return digits;
    }

    private static flag(value: unknown): number {

        if (typeof value !== 'boolean') throw new CondoAdminCondoRefusedError('Indicador precisa ser verdadeiro ou falso');

        return value ? 1 : 0;
    }

    private static coordinate(value: unknown, limit: number, field: string): number {

        if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit)
            throw new CondoAdminCondoRefusedError(`${field} precisa estar entre -${limit} e ${limit}`);

        return value;
    }
}
