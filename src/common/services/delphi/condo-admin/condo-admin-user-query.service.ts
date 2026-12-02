import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    escapeLike,
    labelsMatching,
    LegacySearchRequest,
    LegacySqlParams,
} from "../legacy-filter/legacy-filter";
import {
    CONDO_ADMIN_USER_DEFAULT_ORDER,
    CONDO_ADMIN_USER_TIEBREAK,
    condoAdminUserCatalog,
    USER_LINK_ALIAS,
    USER_LINK_SOURCE,
    USER_LINK_STATE_LABELS,
    USER_LINK_UNIT,
} from "./condo-admin-user.catalog";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";

/** O morador não existe, ou não está em modulocker algum do escopo de quem perguntou. */
export class CondoAdminUserNotFoundError extends Error {}

export interface CondoAdminUserPage {
    info: { total: number; size: number; offset: number; limit: number };
    data: Array<Record<string, unknown>>;
}

/** Um vínculo do morador com um modulocker, já recortado pelo escopo. */
export interface CondoAdminUserLink {
    idUsuario?: number;
    idMcm: number;
    uuidMcm: string;
    snMcm: string;
    mcmDescription: string;
    uuidInstall: string;
    condoDescription: string;
    state: number;
    admin: number;
}

/** O morador com os vínculos que quem perguntou pode ver. */
export interface CondoAdminUserRecord {
    idUsuario: number;
    uuidUsuario: string;
    name: string;
    phone: string;
    cpf: string;
    email: string;
    nickname: string;
    notes: string;
    isHandicap: number;
    receiveInCommonBoxes: number;
    activated: number;
    updatedAt: Date;
    links: CondoAdminUserLink[];
}

/**
 * A leitura dos moradores dos condomínios que ainda estão no Delphi, para a
 * gestão do condomínio.
 *
 * O escopo do gestor **não vem do corpo da requisição**: ele é imposto aqui,
 * como mais uma cláusula conjugada por `AND`, sobre o condomínio de cada
 * vínculo. Um morador que está em dois condomínios aparece para o gestor de um
 * deles só com o vínculo daquele.
 */
@Injectable()
export class CondoAdminUserQueryService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
    ) { }

    describeFilters() {
        return {
            ...condoAdminUserCatalog.describe(),
            defaultOrder: CONDO_ADMIN_USER_DEFAULT_ORDER,
        };
    }

    /**
     * @param scopedCondoIds `undefined` é ausência de escopo (backoffice);
     *        `[]` é gestor sem condomínio nenhum, e o resultado é página vazia.
     */
    async search(
        request: LegacySearchRequest,
        scopedCondoIds?: string[],
    ): Promise<CondoAdminUserPage> {

        const params = new LegacySqlParams();
        const limit = condoAdminUserCatalog.limitOf(request);
        const offset = condoAdminUserCatalog.offsetOf(request);
        const where = [
            this.scopeClause(scopedCondoIds, params),
            condoAdminUserCatalog.where(request, params),
            this.textClause(request?.query, params),
        ].filter(Boolean).join(' AND ');
        const orderBy = condoAdminUserCatalog.orderBy(request?.order, CONDO_ADMIN_USER_DEFAULT_ORDER, CONDO_ADMIN_USER_TIEBREAK);

        if (scopedCondoIds?.length === 0)
            return { info: { total: 0, size: 0, offset, limit }, data: [] };

        const rows = await this.dataSource.query(`
            SELECT COUNT(*) OVER() total, ${USER_LINK_ALIAS}.*, LEFT(${USER_LINK_UNIT}, 400) unit
            FROM ${USER_LINK_SOURCE}
            WHERE ${where}
            ORDER BY ${orderBy}
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `, params.values) ?? [];

        // Página além do fim não traz linha, e com ela não vem o total.
        const total = rows.length
            ? Number(rows[0].total)
            : offset > 0
                ? Number((await this.dataSource.query(`
                    SELECT COUNT(*) total FROM ${USER_LINK_SOURCE} WHERE ${where}
                `, params.values))[0]?.total ?? 0)
                : 0;

        return {
            info: { total, size: rows.length, offset, limit },
            data: rows.map((row) => ({
                id: row.uuidUsuario,
                legacyCode: Number(row.idUsuario),
                name: row.name ?? '',
                phone: row.phone ?? '',
                cpf: row.cpf ?? '',
                email: row.email ?? '',
                activated: Number(row.activated) === 1,
                updatedAt: row.updatedAt,
                condoId: row.uuidInstall,
                condoDescription: row.condoDescription ?? '',
                modulockerId: row.uuidMcm,
                mlSN: row.snMcm,
                mcmDescription: row.mcmDescription ?? '',
                unit: row.unit ?? '',
                state: Number(row.state),
                stateLabel: USER_LINK_STATE_LABELS[String(Number(row.state))] ?? null,
                admin: Number(row.admin) === 1,
            })),
        };
    }

    /**
     * O texto livre: começo do nome ou do telefone, CPF exato, um pedaço da
     * unidade, ou o rótulo de um estado ("bloq" acha os bloqueados).
     */
    private textClause(query: string | undefined, params: LegacySqlParams): string | null {

        const text = String(query ?? '').trim();

        if (!text) return null;

        const prefix = params.add(`${escapeLike(text)}%`);
        const parts = [
            `${USER_LINK_ALIAS}.name LIKE ${prefix} ESCAPE '\\'`,
            `${USER_LINK_ALIAS}.phone LIKE ${prefix} ESCAPE '\\'`,
            `${USER_LINK_ALIAS}.cpf = ${params.add(text)}`,
            `${USER_LINK_UNIT} LIKE ${params.add(`%${escapeLike(text)}%`)} ESCAPE '\\'`,
        ];

        const states = labelsMatching(USER_LINK_STATE_LABELS, text);

        if (states.length)
            parts.push(`${USER_LINK_ALIAS}.state IN (${states.map((state) => params.add(Number(state))).join(', ')})`);

        return `(${parts.join(' OR ')})`;
    }

    /**
     * O morador com os vínculos do escopo, os complementos (torre, apartamento)
     * de cada modulocker e onde está o último aviso de usuários em cada um.
     */
    async findDetailed(uuid: string, scopedCondoIds?: string[]): Promise<Record<string, unknown>> {

        const user = await this.findByUuid(uuid, scopedCondoIds);
        const idMcms = user.links.map((link) => link.idMcm);

        const complements = await this.dataSource.query(`
            SELECT UE.IDMCM idMcm, LOWER(CONVERT(VARCHAR(36), C.UUIDCOMPLEMENTO)) uuidComplemento, C.IDTIPOCOMPLEMENTO idTipoComplemento,
                   T.DSCOMPLEMENTO kind, C.VLCOMPLEMENTO value
            FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON ( T.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
            WHERE UE.IDUSUARIO = @0 AND UE.IDMCM IN ( ${idMcms.join(', ')} )
            ORDER BY UE.IDMCM, C.IDTIPOCOMPLEMENTO
        `, [user.idUsuario]);

        const sent = await this.dispatch.statusOf('users', { idUsuario: user.idUsuario }, idMcms);

        return {
            id: user.uuidUsuario,
            legacyCode: user.idUsuario,
            name: user.name ?? '',
            phone: user.phone ?? '',
            cpf: user.cpf ?? '',
            email: user.email ?? '',
            nickname: user.nickname ?? '',
            notes: user.notes ?? '',
            isHandicap: Number(user.isHandicap) === 1,
            receiveInCommonBoxes: Number(user.receiveInCommonBoxes) === 1,
            activated: Number(user.activated) === 1,
            updatedAt: user.updatedAt,
            modulockers: user.links.map((link) => ({
                modulockerId: link.uuidMcm,
                mlSN: link.snMcm,
                mcmDescription: link.mcmDescription ?? '',
                condoId: link.uuidInstall,
                condoDescription: link.condoDescription ?? '',
                state: Number(link.state),
                stateLabel: USER_LINK_STATE_LABELS[String(Number(link.state))] ?? null,
                admin: Number(link.admin) === 1,
                complements: complements
                    .filter((row) => Number(row.idMcm) === link.idMcm)
                    .map((row) => ({
                        id: row.uuidComplemento,
                        kind: row.kind ?? '',
                        value: row.value ?? '',
                    })),
                sentToModulocker: this.sentView(
                    sent.find((status) => status.idMcm === link.idMcm),
                    Number(user.activated) === 1,
                ),
            })),
        };
    }

    /**
     * O morador pelo uuid, com os vínculos do escopo.
     *
     * Fora do escopo — ou só com vínculos removidos — responde **não
     * encontrado**, e não "sem permissão": distinguir as duas confirmaria a
     * existência do uuid para quem varre.
     */
    async findByUuid(uuid: string, scopedCondoIds?: string[]): Promise<CondoAdminUserRecord> {

        if (scopedCondoIds?.length === 0)
            throw new CondoAdminUserNotFoundError('Usuário não localizado');

        const params = new LegacySqlParams();
        const byUuid = `${USER_LINK_ALIAS}.uuidUsuario = ${params.add(String(uuid ?? '').toLowerCase())}`;
        const scope = this.scopeClause(scopedCondoIds, params);

        const links: CondoAdminUserLink[] = await this.dataSource.query(`
            SELECT ${USER_LINK_ALIAS}.idUsuario, ${USER_LINK_ALIAS}.idMcm, ${USER_LINK_ALIAS}.uuidMcm, ${USER_LINK_ALIAS}.snMcm,
                   ${USER_LINK_ALIAS}.mcmDescription, ${USER_LINK_ALIAS}.uuidInstall,
                   ${USER_LINK_ALIAS}.condoDescription, ${USER_LINK_ALIAS}.state, ${USER_LINK_ALIAS}.admin
            FROM ${USER_LINK_SOURCE}
            WHERE ${byUuid} AND ${scope}
            ORDER BY ${USER_LINK_ALIAS}.idMcm
        `, params.values);

        if (!links?.length) throw new CondoAdminUserNotFoundError('Usuário não localizado');

        const [user] = await this.dataSource.query(`
            SELECT IDUSUARIO idUsuario, LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) uuidUsuario, NMUSUARIO name, TELEFONE phone,
                   CPF cpf, EMAIL email, NICKNAME nickname, OBS notes,
                   FLCADEIRANTE isHandicap, FLRECEIVEINCOMMONBOXES receiveInCommonBoxes,
                   CASE WHEN ISNULL(TOKEN, '') = '' THEN 0 ELSE 1 END activated,
                   DTUPDATE updatedAt
            FROM MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0
        `, [Number(links[0].idUsuario)]);

        return {
            ...user,
            idUsuario: Number(user.idUsuario),
            links: links.map(({ idUsuario: _, ...link }) => ({ ...link, idMcm: Number(link.idMcm) })),
        };
    }

    /**
     * Morador que ainda não abriu o app não entra na lista do equipamento, por
     * mais que o aviso tenha sido confirmado: o `userSearch` da porta 8090 só
     * devolve quem tem `TOKEN`. Dizer "confirmado" para ele seria mentir.
     */
    private sentView(
        status: { state: string; requestedAt: Date | null; confirmedAt: Date | null } | undefined,
        activated: boolean,
    ) {
        return {
            state: activated ? (status?.state ?? 'never-sent') : 'waiting-activation',
            requestedAt: status?.requestedAt ?? null,
            confirmedAt: activated ? (status?.confirmedAt ?? null) : null,
        };
    }

    /**
     * O escopo como cláusula, com os uuids por parâmetro. Sem escopo — o
     * backoffice — a cláusula é verdadeira, e não ausente.
     */
    private scopeClause(scopedCondoIds: string[] | undefined, params: LegacySqlParams): string {

        if (!scopedCondoIds) return '1 = 1';

        const placeholders = scopedCondoIds.map((condoId) => params.add(String(condoId).toLowerCase()));

        return `${USER_LINK_ALIAS}.uuidInstall IN (${placeholders.join(', ')})`;
    }
}
