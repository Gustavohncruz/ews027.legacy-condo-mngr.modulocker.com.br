import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    LEGACY_DELIVERER_OPTIONS,
    LEGACY_REGULAR_DELIVERY_MODE_OPTIONS,
    LEGACY_SIREN_MODE_OPTIONS,
    LEGACY_YES_NO_OPTIONS,
} from "src/common/constants/legacy-registry.constants";
import { flagsDeIdParametro } from "src/common/helper/box.helper";

/** O catálogo pedido não existe. */
export class RegistryCatalogNotFoundError extends Error {}

export interface RegistryCatalogItem {
    id: number | string;
    name: string;
    [extra: string]: unknown;
}

/**
 * As listas que alimentam os combos da ficha do MCMManut, lidas das mesmas
 * tabelas (`uDM.dfm`), e as listas fixas que o form escreve no próprio SQL.
 */
@Injectable()
export class RegistryCatalogService {

    private readonly catalogs: Record<string, () => Promise<RegistryCatalogItem[]>> = {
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
        'deliverers': async () => RegistryCatalogService.fixed(LEGACY_DELIVERER_OPTIONS),
        'siren-modes': async () => RegistryCatalogService.fixed(LEGACY_SIREN_MODE_OPTIONS),
        'regular-delivery-modes': async () => RegistryCatalogService.fixed(LEGACY_REGULAR_DELIVERY_MODE_OPTIONS),
        'yes-no': async () => RegistryCatalogService.fixed(LEGACY_YES_NO_OPTIONS),
    };

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    names(): string[] {
        return Object.keys(this.catalogs);
    }

    async read(name: string): Promise<RegistryCatalogItem[]> {

        const catalog = this.catalogs[name];

        if (!catalog)
            throw new RegistryCatalogNotFoundError(`Catálogo ${name} não existe. Disponíveis: ${this.names().join(', ')}`);

        return catalog();
    }

    private async simple(sql: string): Promise<RegistryCatalogItem[]> {

        const rows = await this.dataSource.query(sql) ?? [];

        return rows.map((row) => ({ ...row, id: Number(row.id), name: row.name ?? '' }));
    }

    private async cities(): Promise<RegistryCatalogItem[]> {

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

    private async integrators(): Promise<RegistryCatalogItem[]> {

        const rows = await this.dataSource.query(`
            SELECT IDINTEGRADOR, LOWER(CONVERT(VARCHAR(36), UUIDINTEGRADOR)) uuid, NMINTEGRADOR
            FROM MLINTEGRADOR WITH(NOLOCK)
            ORDER BY NMINTEGRADOR
        `) ?? [];

        return rows.map((row) => ({ id: Number(row.IDINTEGRADOR), uuid: row.uuid, name: row.NMINTEGRADOR ?? '' }));
    }

    private async complementTypes(): Promise<RegistryCatalogItem[]> {

        const rows = await this.dataSource.query(`
            SELECT IDTIPOCOMPLEMENTO, LOWER(CONVERT(VARCHAR(36), UUIDTIPOCOMPLEMENTO)) uuid, DSCOMPLEMENTO
            FROM MLTIPOCOMPLEMENTO WITH(NOLOCK)
            ORDER BY DSCOMPLEMENTO
        `) ?? [];

        return rows.map((row) => ({ id: Number(row.IDTIPOCOMPLEMENTO), uuid: row.uuid, name: row.DSCOMPLEMENTO ?? '' }));
    }

    /**
     * Os modelos de armário, com o desenho de cada um: é o combo "Modelo" do
     * `TfrmModule` (`uDM.dfm:1088`) e a prévia que ele desenha a partir do
     * `MLTEMPLATEBOXDETAIL`.
     */
    private async templates(): Promise<RegistryCatalogItem[]> {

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

        const byTemplate = new Map<number, Array<Record<string, unknown>>>();

        for (const row of details ?? []) {
            const id = Number(row.IDTEMPLATEBOX);
            if (!byTemplate.has(id)) byTemplate.set(id, []);
            byTemplate.get(id).push({
                id: Number(row.IDTEMPLATEBOXDETAIL),
                order: RegistryCatalogService.number(row.ORDEM),
                row: RegistryCatalogService.number(row.LINHA),
                column: RegistryCatalogService.number(row.COLUNA),
                slotStart: RegistryCatalogService.number(row.SLOT_INIC),
                slotEnd: RegistryCatalogService.number(row.SLOT_FIM),
                channel: RegistryCatalogService.number(row.CHANNEL),
                size: { id: Number(row.IDTAMANHOBOX), name: row.DESCRICAO ?? '' },
                parameterId: RegistryCatalogService.number(row.IDPARAMETRO),
            });
        }

        return (templates ?? []).map((row) => ({
            id: Number(row.IDTEMPLATEBOX),
            name: row.DSTEMPLATEBOX ?? '',
            sku: row.SKUTEMPLATEBOX ?? null,
            boxes: byTemplate.get(Number(row.IDTEMPLATEBOX)) ?? [],
        }));
    }

    /** O parâmetro da porta, com o que ele quer dizer em cadeirante, reserva e térmico. */
    private async boxParameters(): Promise<RegistryCatalogItem[]> {

        const rows = await this.dataSource.query(`
            SELECT IDPARAMETRO, DSPARAMETRO FROM MLPARAMETRO WITH(NOLOCK) ORDER BY IDPARAMETRO
        `) ?? [];

        return rows.map((row) => {
            const flags = flagsDeIdParametro(Number(row.IDPARAMETRO));
            return {
                id: Number(row.IDPARAMETRO),
                name: row.DSPARAMETRO ?? '',
                handicap: flags.isHandi,
                reserved: flags.isRegularReservable,
                thermal: flags.isThermal,
            };
        });
    }

    private async boxSizes(): Promise<RegistryCatalogItem[]> {

        const rows = await this.dataSource.query(`
            SELECT IDTAMANHOBOX, DESCRICAO, ALTURA, LARGURA, PROFUNDIDADE
            FROM MLTAMANHOBOX WITH(NOLOCK)
            ORDER BY IDTAMANHOBOX
        `) ?? [];

        return rows.map((row) => ({
            id: Number(row.IDTAMANHOBOX),
            name: row.DESCRICAO ?? '',
            height: RegistryCatalogService.number(row.ALTURA),
            width: RegistryCatalogService.number(row.LARGURA),
            depth: RegistryCatalogService.number(row.PROFUNDIDADE),
        }));
    }

    private static fixed(options: Record<string, string>): RegistryCatalogItem[] {
        return Object.entries(options).map(([id, name]) => ({ id: Number(id), name }));
    }

    private static number(value: unknown): number | null {
        return value === null || value === undefined ? null : Number(value);
    }
}
