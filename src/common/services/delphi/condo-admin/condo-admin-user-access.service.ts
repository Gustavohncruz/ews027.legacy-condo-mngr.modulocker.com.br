import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffUserBlockService } from "../app-bff/app-bff-user-block.service";
import { AppBffPendingService } from "../app-bff/app-bff-pending.service";
import { CondoAdminUserNotFoundError, CondoAdminUserQueryService } from "./condo-admin-user-query.service";
import { USER_LINK_STATE_LABELS } from "./condo-admin-user.catalog";

/** O pedido não cabe no estado atual do morador: decidir quem não está pendente. */
export class CondoAdminUserConflictError extends Error {}

/** Um morador que espera o síndico num condomínio, já juntado entre os modulockers. */
export interface CondoAdminPendingUser {
    id: string;
    legacyCode: number;
    name: string;
    phone: string;
    unit: string;
    /** 3 bloqueado, 4 aguardando aprovação. */
    state: number;
    stateLabel: string | null;
    updatedAt: Date;
}

interface PendingEntry extends CondoAdminPendingUser {
    items: { userId: string; mcmRef: string }[];
}

/**
 * Bloqueio e aprovação do morador pela gestão do condomínio.
 *
 * As escritas são as mesmas que o síndico faz pelo app
 * ({@link AppBffUserBlockService} e {@link AppBffPendingService}); aqui só
 * entram o escopo da sessão e a tradução do uuid e do condomínio para as
 * chaves do Delphi.
 *
 * O bloqueio alcança a conta inteira no legado (`MLUSUARIO.IDSTAPP` e todos
 * os vínculos), e não só o condomínio informado: é o que o serviço do app faz.
 */
@Injectable()
export class CondoAdminUserAccessService {

    /** `MLGRUPOUSUARIO_MLUSUARIO.STUSUARIO`: 3 bloqueado, 4 aguardando o síndico. */
    private static readonly BLOQUEADO = 3;
    private static readonly AGUARDANDO = 4;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly query: CondoAdminUserQueryService,
        private readonly blocker: AppBffUserBlockService,
        private readonly pending: AppBffPendingService,
    ) { }

    /**
     * O morador precisa ter vínculo no condomínio informado, e o condomínio
     * estar no escopo; fora disso é não encontrado.
     *
     * O desbloqueio vai com `adminVerified`: quem pede já foi conferido pelo
     * perfil e pelo escopo da sessão, e não é um usuário do Delphi.
     */
    async setBlocked(uuid: string, condoId: string, blocked: boolean, scopedCondoIds?: string[]): Promise<void> {

        const condo = await this.findCondo(condoId, scopedCondoIds);
        const user = await this.query.findByUuid(uuid, [condo.uuidInstall]);

        const saved = await this.blocker.save(user.idUsuario, blocked, undefined, true);

        if (!saved) throw new CondoAdminUserNotFoundError('Usuário não localizado');
    }

    /** Quem espera o síndico no condomínio, um item por morador. */
    async listPending(condoId: string, scopedCondoIds?: string[]): Promise<CondoAdminPendingUser[]> {

        const condo = await this.findCondo(condoId, scopedCondoIds);

        return (await this.pendingOf(condo)).map(({ items: _, ...user }) => user);
    }

    /**
     * Aprova ou recusa o morador em todos os modulockers do condomínio em que
     * ele espera.
     *
     * **Recusar apaga o morador do legado**, a conta inteira, como no app.
     */
    async decide(
        condoId: string,
        uuid: string,
        approve: boolean,
        scopedCondoIds?: string[],
    ): Promise<{ id: string; approved: boolean; decided: number }> {

        const condo = await this.findCondo(condoId, scopedCondoIds);
        const user = await this.query.findByUuid(uuid, [condo.uuidInstall]);

        const entry = (await this.pendingOf(condo)).find((pending) => pending.legacyCode === user.idUsuario);

        if (!entry)
            throw new CondoAdminUserConflictError('O usuário não está aguardando aprovação neste condomínio');

        const decided = await this.pending.decide(entry.items, approve, 0);

        if (!decided)
            throw new CondoAdminUserConflictError('O usuário não está aguardando aprovação neste condomínio');

        return { id: user.uuidUsuario, approved: approve, decided };
    }

    /**
     * A lista do app pelo `IDSITE`, recortada aos modulockers deste condomínio
     * — o `IDSITE` é texto livre e nada impede dois condomínios com o mesmo —
     * e completada com o uuid, o estado e a data que ela não traz.
     *
     * O estado é o do vínculo; com um modulocker aguardando e outro bloqueado,
     * vale o aguardando, que é o que pede a decisão.
     */
    private async pendingOf(condo: { idInstall: number; idSite: string }): Promise<PendingEntry[]> {

        if (!condo.idSite) return [];

        const items = await this.pending.list(condo.idSite);

        const idUsuarios = [...new Set(items.map((item) => Number(item.userId)).filter(Boolean))];

        if (!idUsuarios.length) return [];

        const links: Array<{ idUsuario: number; uuidUsuario: string; idMcm: number; state: number; updatedAt: Date }> =
            await this.dataSource.query(`
                SELECT U.IDUSUARIO idUsuario, LOWER(CONVERT(VARCHAR(36), U.UUIDUSUARIO)) uuidUsuario,
                       U.DTUPDATE updatedAt, M.IDMCM idMcm, GU.STUSUARIO state
                FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO )
                    JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                    JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
                WHERE M.IDINSTALL = @0 AND GU.STUSUARIO IN ( @1, @2 )
                  AND U.IDUSUARIO IN ( ${idUsuarios.join(', ')} )
            `, [
                condo.idInstall,
                CondoAdminUserAccessService.BLOQUEADO,
                CondoAdminUserAccessService.AGUARDANDO,
            ]) ?? [];

        const byUser = new Map<number, PendingEntry>();

        for (const item of items) {

            const idUsuario = Number(item.userId);
            const own = links.filter((link) =>
                Number(link.idUsuario) === idUsuario && Number(link.idMcm) === Number(item.mcmRef));

            if (!own.length) continue;

            const state = own.some((link) => Number(link.state) === CondoAdminUserAccessService.AGUARDANDO)
                ? CondoAdminUserAccessService.AGUARDANDO
                : CondoAdminUserAccessService.BLOQUEADO;

            const entry = byUser.get(idUsuario);

            if (entry) {
                entry.items.push({ userId: item.userId, mcmRef: item.mcmRef });
                if (item.complement && !entry.unit.split(' / ').includes(item.complement))
                    entry.unit = entry.unit ? `${entry.unit} / ${item.complement}` : item.complement;
                if (state === CondoAdminUserAccessService.AGUARDANDO) {
                    entry.state = state;
                    entry.stateLabel = USER_LINK_STATE_LABELS[String(state)] ?? null;
                }
                continue;
            }

            byUser.set(idUsuario, {
                id: own[0].uuidUsuario,
                legacyCode: idUsuario,
                name: item.name,
                phone: item.phone,
                unit: item.complement ?? '',
                state,
                stateLabel: USER_LINK_STATE_LABELS[String(state)] ?? null,
                updatedAt: own[0].updatedAt,
                items: [{ userId: item.userId, mcmRef: item.mcmRef }],
            });
        }

        return [...byUser.values()];
    }

    /** Fora do escopo é não encontrado, como o morador: não confirma que o condomínio existe. */
    private async findCondo(
        condoId: string,
        scopedCondoIds?: string[],
    ): Promise<{ idInstall: number; uuidInstall: string; idSite: string }> {

        const uuid = String(condoId ?? '').toLowerCase();

        if (scopedCondoIds && !scopedCondoIds.some((id) => String(id).toLowerCase() === uuid))
            throw new CondoAdminUserNotFoundError('Condomínio não localizado');

        const [row] = await this.dataSource.query(`
            SELECT I.IDINSTALL, LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall, I.IDSITE
            FROM MLINSTALL I WITH(NOLOCK)
            WHERE LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) = @0
        `, [uuid]) ?? [];

        if (!row) throw new CondoAdminUserNotFoundError('Condomínio não localizado');

        return { idInstall: Number(row.IDINSTALL), uuidInstall: row.uuidInstall, idSite: String(row.IDSITE ?? '') };
    }
}
