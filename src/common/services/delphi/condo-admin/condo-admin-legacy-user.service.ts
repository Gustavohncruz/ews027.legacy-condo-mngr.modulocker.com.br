import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { createHash, randomInt, randomUUID } from "crypto";
import { DataSource, EntityManager, QueryRunner } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffUserRemoveService } from "../app-bff/app-bff-user-remove.service";
import { CondoAdminUserCommandService, CondoAdminUserRefusedError } from "./condo-admin-user-command.service";
import { CondoAdminUserNotFoundError } from "./condo-admin-user-query.service";
import { CondoAdminUserConflictError } from "./condo-admin-user-access.service";
import { ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto, UsuarioMcmVinculoDto } from "src/common/controllers/frontend-cad-user/type/frontend-cad-user.dto";
import { firstValueFrom } from "rxjs";
import { HttpService } from "@nestjs/axios";

/** Um complemento do condomínio (torre, apartamento), com os valores do padrão. */
export interface CondoAdminLegacyKind {
    id: number;
    name: string;
    onlyNumber: boolean;
    /**
     * Aceita qualquer valor, com os do padrão só como sugestão. É sempre o
     * último nível: o Delphi não guarda atributo de "restrito à lista" — só o
     * `SOMENTENUMERO` —, e a unidade final (apartamento, casa) é a que menos
     * cabe numa lista fechada.
     */
    freeText: boolean;
    values: string[];
}

export interface CondoAdminLegacyUserInput {
    /** `MLINSTALL.IDINSTALL`. */
    condoId: number;
    name: string;
    phone: string;
    /** `kindId` é o `IDTIPOCOMPLEMENTO`. */
    kinds?: Array<{ kindId: number; value: string }>;
}

export interface CondoAdminLegacyUserView {
    id: number;
    condoId: number;
    name: string;
    phone: string;
    kinds: Array<{ kindId: number; name: string; value: string }>;
}

interface CondoMcm {
    idMcm: number;
    stMcm: number;
}

/** O que cada modulocker aceita: os tipos dele e, por tipo, a lista do padrão. */
interface McmKinds {
    kinds: Set<number>;
    standard: Map<number, string[]>;
}

interface Condo {
    idInstall: number;
    mcms: CondoMcm[];
    kinds: CondoAdminLegacyKind[];
    byMcm: Map<number, McmKinds>;
}

/** Valor por `IDTIPOCOMPLEMENTO`. */
type Unit = Map<number, string>;

/**
 * O cadastro de moradores nos condomínios que só existem no Delphi: o
 * condomínio pelo `IDINSTALL`, o morador pelo `IDUSUARIO`.
 *
 * No legado, cada morador numa unidade é **uma linha de `MLUSUARIO`**: o mesmo
 * telefone aparece em várias linhas, uma por unidade, e o app escolhe entre
 * elas. O que não pode haver é a mesma pessoa duas vezes na mesma unidade —
 * nome, telefone e complementos iguais no condomínio.
 *
 * Os complementos do condomínio juntam duas fontes do Delphi que não batem: os
 * tipos ligados ao modulocker (`MLMCM_MLTIPOCOMPLEMENTO`) e os tipos que têm
 * padrão (`MLMCM_COMPLEMENTOPADRAO`). Há modulocker com padrão para tipo que não
 * está ligado a ele, e com tipo ligado sem padrão; qualquer uma das duas sozinha
 * tiraria da tela um complemento que os moradores têm.
 *
 * Toda escrita termina com o aviso de usuários em `MLTASKTRAY`, que é a fila
 * que o Delphi lê para levar o morador aos modulockers.
 */
@Injectable()
export class CondoAdminLegacyUserService {

    private readonly logger = new Logger(CondoAdminLegacyUserService.name);

    /** O mesmo piso do Delphi. Telefone menor que isso não é telefone. */
    private static readonly MIN_PHONE_LENGTH = 10;

    /** `IDREST = 3`: a origem é o frontend de gestão. */
    private static readonly ORIGEM_FRONT = 3;

    private static readonly ACTIVE = 0;

    private static readonly TASK_NOTE = 'ews027 condoAdminLegacyUser';

    private static readonly DUPLICATE = 'Já existe morador com esse nome e telefone nesta unidade';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly commands: CondoAdminUserCommandService,
        private readonly dispatch: ModulockerDispatchStatusService,
        private readonly remover: AppBffUserRemoveService,
        private readonly httpService: HttpService,
    ) { }

    async listKinds(condoId: number, scopedCondoIds?: string[]): Promise<{ condoId: number; kinds: CondoAdminLegacyKind[] }> {

        const condo = await this.readCondo(condoId, scopedCondoIds);

        return { condoId: condo.idInstall, kinds: condo.kinds };
    }

    /**
     * Cadastra o morador em todos os modulockers do condomínio.
     *
     * A mesma pessoa na mesma unidade não entra duas vezes: ativa, é conflito;
     * inativa (removida, bloqueada ou aguardando o síndico), é **reativada**
     * como o `TUserAdd.New` do Delphi (`WebServiceRestModulockerApp`,
     * `Model.clientUser.pas:8393`) — o cadastro e os vínculos do condomínio
     * voltam a 0, e o nome gravado fica. O Delphi acha quem reativar só pelo
     * telefone; aqui a chave é nome, telefone e unidade, porque o mesmo telefone
     * tem uma linha por unidade e a mais recente pode ser outra.
     *
     * Os modulockers seguem a regra `MCMInativo` do mesmo método: os inativos
     * antes do primeiro ativo ficam de fora, e sem nenhum ativo o condomínio está
     * desativado.
     */
    async create(
        input: CondoAdminLegacyUserInput,
        scopedCondoIds?: string[],
    ): Promise<CondoAdminLegacyUserView & { reactivated: boolean }> {

        const phone = CondoAdminLegacyUserService.digits(input?.phone);

        if (phone.length < CondoAdminLegacyUserService.MIN_PHONE_LENGTH)
            throw new CondoAdminUserRefusedError('Telefone inválido');

        const name = String(input?.name ?? '').trim();

        if (!name) throw new CondoAdminUserRefusedError('Nome não informado');

        const condo = await this.readCondo(input?.condoId, scopedCondoIds);
        const mcms = CondoAdminLegacyUserService.activeMcms(condo.mcms);
        const unit = this.parseKinds(condo, input?.kinds);

        this.validate(condo, unit, new Set(unit.keys()));

        const { idUsuario, reactivated } = await this.dataSource.transaction(async (tx) => {

            const same = await this.findSame(tx, condo, phone, name, unit);

            if (same.some((user) => user.active))
                throw new CondoAdminUserConflictError(CondoAdminLegacyUserService.DUPLICATE);

            const id = same.length
                ? Math.max(...same.map((user) => user.idUsuario))
                : await this.insertUser(tx, phone, name, mcms[0].idMcm);

            if (same.length) await this.reactivate(tx, id, condo);

            for (const mcm of mcms)
                await this.commands.enroll(tx, id, mcm.idMcm);

            await this.writeKinds(tx, id, condo, unit);

            await this.dispatch.enqueue(tx, 'users', { idUsuario: id }, CondoAdminLegacyUserService.TASK_NOTE);

            return { idUsuario: id, reactivated: same.length > 0 };
        });

        this.logger.log(`Morador ${idUsuario} ${reactivated ? 'reativado' : 'cadastrado'} no condomínio ${condo.idInstall}`);

        return { ...(await this.read(idUsuario, condo)), reactivated };
    }

    /**
     * Altera o nome e os complementos do morador naquele condomínio.
     *
     * O telefone não muda: é a identidade do morador no app. Complemento que não
     * veio fica como está, e só o que mudou passa pela validação do padrão —
     * há condomínio com a maior parte dos valores gravados fora do padrão, e
     * validar tudo travaria qualquer edição desses moradores.
     */
    async update(
        idUsuario: number,
        input: CondoAdminLegacyUserInput,
        scopedCondoIds?: string[],
    ): Promise<CondoAdminLegacyUserView> {

        const condo = await this.readCondo(input?.condoId, scopedCondoIds);
        const user = await this.readUser(idUsuario, condo);

        if (CondoAdminLegacyUserService.digits(input?.phone) !== CondoAdminLegacyUserService.digits(user.phone))
            throw new CondoAdminUserRefusedError('O telefone não pode ser alterado');

        const name = String(input?.name ?? '').trim();

        if (!name) throw new CondoAdminUserRefusedError('Nome não informado');

        const sent = this.parseKinds(condo, input?.kinds);
        const current = (await this.unitsOf(this.dataSource.manager, [user.idUsuario], condo)).get(user.idUsuario) ?? new Map();

        const changed: Unit = new Map([...sent].filter(([kindId, value]) => value !== (current.get(kindId) ?? '')));

        this.validate(condo, changed, new Set(changed.keys()));

        const unit: Unit = new Map([...current, ...changed]);
        const sameKey = CondoAdminLegacyUserService.normalize(name) === CondoAdminLegacyUserService.normalize(user.name)
            && !changed.size;

        await this.dataSource.transaction(async (tx) => {

            if (!sameKey) {

                const same = await this.findSame(tx, condo, CondoAdminLegacyUserService.digits(user.phone), name, unit);

                if (same.some((other) => other.active && other.idUsuario !== user.idUsuario))
                    throw new CondoAdminUserConflictError(CondoAdminLegacyUserService.DUPLICATE);
            }

            await tx.query(`
                UPDATE MLUSUARIO SET NMUSUARIO = @0, IDREST = @1 WHERE IDUSUARIO = @2
            `, [name.toUpperCase(), CondoAdminLegacyUserService.ORIGEM_FRONT, user.idUsuario]);

            await this.writeKinds(tx, user.idUsuario, condo, changed);

            await this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminLegacyUserService.TASK_NOTE);
        });

        return this.read(user.idUsuario, condo);
    }

    /**
     * Remoção lógica: o vínculo com os modulockers do condomínio fica removido
     * (`STUSUARIO = 2`), e o cadastro, que pode valer em outro condomínio,
     * continua. É a mesma remoção do síndico pelo app, com o aviso à fila.
     */
    async remove(idUsuario: number, condoId: number, scopedCondoIds?: string[]): Promise<void> {

        const condo = await this.readCondo(condoId, scopedCondoIds);
        const user = await this.readUser(idUsuario, condo);

        await this.remover.remove({
            userId: String(user.idUsuario),
            mcmIds: condo.mcms.map((mcm) => mcm.idMcm),
        });
    }

    /**
     * O condomínio do escopo, os modulockers dele e os complementos.
     *
     * Fora do escopo é **não encontrado**, a mesma resposta de condomínio
     * inexistente.
     */
    private async readCondo(condoId: number, scopedCondoIds?: string[]): Promise<Condo> {

        const idInstall = Number(condoId);

        if (!Number.isInteger(idInstall) || idInstall <= 0 || scopedCondoIds?.length === 0)
            throw new CondoAdminUserNotFoundError('Condomínio não localizado');

        const params: unknown[] = [idInstall];
        let scope = '1 = 1';

        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((uuid) => {
                params.push(String(uuid).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }

        const rows = await this.dataSource.query(`
            SELECT I.IDINSTALL, M.IDMCM, ISNULL(M.STMCM, 0) STMCM
            FROM MLINSTALL I WITH(NOLOCK)
                LEFT JOIN MLMCM M WITH(NOLOCK) ON ( M.IDINSTALL = I.IDINSTALL )
            WHERE I.IDINSTALL = @0 AND ${scope}
            ORDER BY M.IDMCM
        `, params);

        if (!rows?.length) throw new CondoAdminUserNotFoundError('Condomínio não localizado');

        const mcms = rows
            .filter((row) => row.IDMCM !== null && row.IDMCM !== undefined)
            .map((row) => ({ idMcm: Number(row.IDMCM), stMcm: Number(row.STMCM) }));

        /**
         * `ORIGEM` separa as duas fontes: `T` é tipo ligado ao modulocker, `P` é
         * linha do padrão. Só a do padrão traz valor e o "somente número".
         */
        const kindRows = mcms.length ? await this.dataSource.query(`
            SELECT K.ORIGEM, K.IDMCM, K.IDTIPOCOMPLEMENTO, T.DSCOMPLEMENTO, K.ORDEM, K.VLCOMPLEMENTO, K.SOMENTENUMERO
            FROM (
                SELECT 'T' ORIGEM, MT.IDMCM, MT.IDTIPOCOMPLEMENTO, MT.ORDEM, NULL VLCOMPLEMENTO, 0 SOMENTENUMERO
                FROM MLMCM_MLTIPOCOMPLEMENTO MT WITH(NOLOCK)
                    JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MT.IDMCM )
                WHERE M.IDINSTALL = @0
                UNION ALL
                SELECT 'P', M.IDMCM, MP.IDTIPOCOMPLEMENTO, MP.ORDEM, MP.VLCOMPLEMENTO, ISNULL(MP.SOMENTENUMERO, 0)
                FROM MLMCM_COMPLEMENTOPADRAO MP WITH(NOLOCK)
                    JOIN MLMCM M WITH(NOLOCK) ON ( M.IDENDERECO = MP.IDENDERECO )
                WHERE M.IDINSTALL = @0
            ) K
                JOIN MLTIPOCOMPLEMENTO T WITH(NOLOCK) ON ( T.IDTIPOCOMPLEMENTO = K.IDTIPOCOMPLEMENTO )
            ORDER BY K.VLCOMPLEMENTO
        `, [idInstall]) : [];

        const kinds = new Map<number, CondoAdminLegacyKind & { order: number }>();
        const byMcm = new Map<number, McmKinds>(mcms.map((mcm) => [mcm.idMcm, { kinds: new Set(), standard: new Map() }]));

        for (const row of kindRows ?? []) {

            const id = Number(row.IDTIPOCOMPLEMENTO);
            const order = row.ORDEM === null || row.ORDEM === undefined ? Number.MAX_SAFE_INTEGER : Number(row.ORDEM);
            const mcm = byMcm.get(Number(row.IDMCM));

            let kind = kinds.get(id);

            if (!kind) {
                kind = { id, name: row.DSCOMPLEMENTO ?? '', onlyNumber: false, freeText: false, values: [], order };
                kinds.set(id, kind);
            }

            kind.order = Math.min(kind.order, order);
            mcm.kinds.add(id);

            if (row.ORIGEM !== 'P') continue;

            if (Number(row.SOMENTENUMERO) === 1) {
                kind.onlyNumber = true;
                continue;
            }

            const value = String(row.VLCOMPLEMENTO ?? '').trim();

            if (!value) continue;

            mcm.standard.set(id, [...(mcm.standard.get(id) ?? []), value]);

            if (!kind.values.includes(value)) kind.values.push(value);
        }

        return {
            idInstall,
            mcms,
            byMcm,
            /** Tipo numérico é campo livre, como no app: a lista viraria uma seleção. */
            kinds: [...kinds.values()]
                .sort((a, b) => a.order - b.order || a.id - b.id)
                .map(({ id, name, onlyNumber, values }, index, all) => ({
                    id, name, onlyNumber, freeText: index === all.length - 1, values: onlyNumber ? [] : values,
                })),
        };
    }

    /** O morador com vínculo em algum modulocker do condomínio. */
    private async readUser(idUsuario: number, condo: Condo): Promise<{ idUsuario: number; name: string; phone: string }> {

        const id = Number(idUsuario);

        if (!Number.isInteger(id) || id <= 0 || !condo.mcms.length)
            throw new CondoAdminUserNotFoundError('Usuário não localizado');

        const [row] = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE
            FROM MLUSUARIO U WITH(NOLOCK)
            WHERE U.IDUSUARIO = @0 AND EXISTS (
                SELECT 1
                FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE GU.IDUSUARIO = U.IDUSUARIO AND MD.IDMCM IN ( ${CondoAdminLegacyUserService.mcmList(condo)} )
            )
        `, [id]) ?? [];

        if (!row) throw new CondoAdminUserNotFoundError('Usuário não localizado');

        return { idUsuario: Number(row.IDUSUARIO), name: row.NMUSUARIO ?? '', phone: row.TELEFONE ?? '' };
    }

    private async read(idUsuario: number, condo: Condo): Promise<CondoAdminLegacyUserView> {

        const user = await this.readUser(idUsuario, condo);
        const unit = (await this.unitsOf(this.dataSource.manager, [idUsuario], condo)).get(idUsuario) ?? new Map();

        return {
            id: user.idUsuario,
            condoId: condo.idInstall,
            name: user.name,
            phone: user.phone,
            kinds: condo.kinds.map((kind) => ({ kindId: kind.id, name: kind.name, value: unit.get(kind.id) ?? '' })),
        };
    }

    /**
     * Os moradores do condomínio com o mesmo nome, telefone e unidade, e se cada
     * um está ativo: cadastro e algum vínculo do condomínio em 0.
     */
    private async findSame(
        tx: EntityManager,
        condo: Condo,
        phone: string,
        name: string,
        unit: Unit,
    ): Promise<Array<{ idUsuario: number; active: boolean }>> {

        if (!condo.mcms.length) return [];

        const candidates = await tx.query(`
            SELECT U.IDUSUARIO,
                   MAX(CASE WHEN ISNULL(U.STUSUARIO, 0) = 0 AND ISNULL(GU.STUSUARIO, 0) = 0 THEN 1 ELSE 0 END) active
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE U.TELEFONE = @0 AND UPPER(LTRIM(RTRIM(U.NMUSUARIO))) = @1
                AND MD.IDMCM IN ( ${CondoAdminLegacyUserService.mcmList(condo)} )
            GROUP BY U.IDUSUARIO
        `, [phone, CondoAdminLegacyUserService.normalize(name)]) ?? [];

        if (!candidates.length) return [];

        const units = await this.unitsOf(tx, candidates.map((row) => Number(row.IDUSUARIO)), condo);

        return candidates
            .map((row) => ({ idUsuario: Number(row.IDUSUARIO), active: Number(row.active) === 1 }))
            .filter((user) => condo.kinds.every((kind) =>
                CondoAdminLegacyUserService.normalize(units.get(user.idUsuario)?.get(kind.id))
                === CondoAdminLegacyUserService.normalize(unit.get(kind.id))));
    }

    /**
     * A unidade de cada morador no condomínio: por tipo, o primeiro valor
     * preenchido entre os endereços dele nos modulockers do condomínio.
     */
    private async unitsOf(manager: EntityManager, ids: number[], condo: Condo): Promise<Map<number, Unit>> {

        const units = new Map<number, Unit>(ids.map((id) => [id, new Map()]));

        if (!ids.length || !condo.mcms.length) return units;

        const rows = await manager.query(`
            SELECT UE.IDUSUARIO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO
            FROM MLUSUARIO_MLENDERECO UE
                JOIN MLCOMPLEMENTO C ON ( C.IDENDERECO = UE.IDENDERECO )
            WHERE UE.IDUSUARIO IN ( ${ids.join(', ')} )
                AND UE.IDMCM IN ( ${CondoAdminLegacyUserService.mcmList(condo)} )
            ORDER BY UE.IDMCM, UE.IDENDERECO
        `) ?? [];

        for (const row of rows) {

            const unit = units.get(Number(row.IDUSUARIO));
            const kindId = Number(row.IDTIPOCOMPLEMENTO);
            const value = String(row.VLCOMPLEMENTO ?? '').trim();

            if (value && !unit.get(kindId)) unit.set(kindId, value);
        }

        return units;
    }

    /** `INSERENEWUSER` do `TUserAdd.New`: nome em maiúsculas, código de ativação e `GUID`. */
    private async insertUser(tx: EntityManager, phone: string, name: string, idMcm: number): Promise<number> {

        const code = Array.from({ length: 6 }, () => randomInt(9)).join('');

        const [inserted] = await tx.query(`
            INSERT INTO MLUSUARIO ( NMUSUARIO, TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, GUID, IDREST )
            VALUES ( @0, @1, @2, GETUTCDATE(), @3, @4, @5, @6 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [
            name.toUpperCase(),
            phone,
            createHash('sha256').update(`${phone}${code}`).digest('hex'),
            idMcm,
            code,
            randomUUID().toUpperCase(),
            CondoAdminLegacyUserService.ORIGEM_FRONT,
        ]) ?? [];

        const idUsuario = Number(inserted?.ID);

        if (!idUsuario) throw new Error('Erro na gravação do usuário');

        return idUsuario;
    }

    /** `UPDATE_MLUSUARIO` e `UPDATEGRUPOSTATUS` do `TUserAdd.New`, nos modulockers do condomínio. */
    private async reactivate(tx: EntityManager, idUsuario: number, condo: Condo): Promise<void> {

        await tx.query(`
            UPDATE MLUSUARIO SET STUSUARIO = @1, IDREST = @2
            WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) <> @1
        `, [idUsuario, CondoAdminLegacyUserService.ACTIVE, CondoAdminLegacyUserService.ORIGEM_FRONT]);

        await tx.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDREST = @2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND ISNULL(GU.STUSUARIO, 0) <> @1
                AND MD.IDMCM IN ( ${CondoAdminLegacyUserService.mcmList(condo)} )
        `, [idUsuario, CondoAdminLegacyUserService.ACTIVE, CondoAdminLegacyUserService.ORIGEM_FRONT]);
    }

    /**
     * Grava cada complemento nos endereços do morador em cada modulocker que tem
     * aquele tipo, criando a linha que faltar: há modulocker com padrão para um
     * tipo que não está ligado a ele, e o `enroll` só cria as linhas dos tipos
     * ligados.
     */
    private async writeKinds(tx: EntityManager, idUsuario: number, condo: Condo, unit: Unit): Promise<void> {

        for (const mcm of condo.mcms) {

            const accepted = condo.byMcm.get(mcm.idMcm).kinds;

            for (const [kindId, value] of unit) {

                if (!accepted.has(kindId)) continue;

                await tx.query(`
                    UPDATE C SET C.VLCOMPLEMENTO = @0, C.IDREST = @1
                    FROM MLCOMPLEMENTO C
                        JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                    WHERE UE.IDUSUARIO = @2 AND UE.IDMCM = @3 AND C.IDTIPOCOMPLEMENTO = @4;

                    INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, IDREST )
                    SELECT UE.IDENDERECO, @4, @0, @1
                    FROM MLUSUARIO_MLENDERECO UE
                    WHERE UE.IDUSUARIO = @2 AND UE.IDMCM = @3 AND NOT EXISTS (
                        SELECT 1 FROM MLCOMPLEMENTO C WHERE C.IDENDERECO = UE.IDENDERECO AND C.IDTIPOCOMPLEMENTO = @4
                    );
                `, [value, CondoAdminLegacyUserService.ORIGEM_FRONT, idUsuario, mcm.idMcm, kindId]);
            }
        }
    }

    private parseKinds(condo: Condo, kinds: CondoAdminLegacyUserInput['kinds']): Unit {

        const unit: Unit = new Map();

        for (const kind of kinds ?? []) {

            const kindId = Number(kind?.kindId);

            if (!condo.kinds.some((item) => item.id === kindId))
                throw new CondoAdminUserRefusedError(`Complemento ${kind?.kindId} não é do condomínio`);

            if (unit.has(kindId))
                throw new CondoAdminUserRefusedError(`Complemento ${kindId} repetido`);

            unit.set(kindId, String(kind?.value ?? '').trim());
        }

        return unit;
    }

    /**
     * Valor vazio passa: complemento não é obrigatório. Tipo "somente número"
     * aceita inteiro positivo; tipo com padrão aceita um dos valores do padrão
     * de cada modulocker que o tem, menos o último nível, que aceita qualquer
     * valor.
     */
    private validate(condo: Condo, unit: Unit, kindIds: Set<number>): void {

        for (const [kindId, value] of unit) {

            if (!kindIds.has(kindId) || !value) continue;

            const kind = condo.kinds.find((item) => item.id === kindId);

            if (kind.onlyNumber) {

                if (!/^\d+$/.test(value) || Number(value) === 0)
                    throw new CondoAdminUserRefusedError(`${kind.name} aceita só número`);

                continue;
            }

            if (kind.freeText) continue;

            for (const mcm of condo.byMcm.values()) {

                const standard = mcm.standard.get(kindId);

                if (standard?.length && !standard.includes(value))
                    throw new CondoAdminUserRefusedError(`${kind.name} fora do padrão definido`);
            }
        }
    }

    private static activeMcms(mcms: CondoMcm[]): CondoMcm[] {

        if (!mcms.length) throw new CondoAdminUserRefusedError('Condomínio sem modulocker');

        const first = mcms.findIndex((mcm) => mcm.stMcm === 0);

        if (first < 0) throw new CondoAdminUserConflictError('Condomínio Desativado');

        return mcms.slice(first);
    }

    /** Os ids vêm do banco, inteiros; por isso podem ir interpolados no `IN`. */
    private static mcmList(condo: Condo): string {

        return condo.mcms.map((mcm) => mcm.idMcm).join(', ');
    }

    private static digits(value: unknown): string {

        return String(value ?? '').replace(/\D/g, '');
    }

    private static normalize(value: unknown): string {

        return String(value ?? '').trim().toUpperCase();
    }

    async findAll(query: FilterUsuarioDto) {
        const page = Math.max(1, query.page ?? 1);
        const limit = Math.min(200, Math.max(1, query.limit ?? 50));
        const offset = (page - 1) * limit;
        const filter = query.filter?.trim() ?? '';

        const params: any[] = [];
        let whereClause = '';

        if (filter !== '') {
            const numericId = Number.isInteger(Number(filter)) ? Number(filter) : -1;
            const likeTerm = `%${filter}%`;
            params.push(numericId, likeTerm, likeTerm, likeTerm, likeTerm);

            whereClause = `
            WHERE (
              U.IDUSUARIO = @0 OR
              U.NMUSUARIO LIKE @1 OR
              U.TELEFONE LIKE @2 OR
              CAST(U.UUIDUSUARIO AS VARCHAR(36)) LIKE @3 OR
              ST.NOME LIKE @4
            )
          `;
        }

        const offsetIdx = params.length;
        const limitIdx = params.length + 1;
        params.push(offset, limit);

        const sql = `
          SELECT
            U.IDUSUARIO AS idUsuario,
            U.NMUSUARIO AS nmUsuario,
            U.TELEFONE AS telefone,
            U.SYSTEMOP AS systemOp,
            U.VERSIONOP AS versionOp,
            U.STUSUARIO AS stUsuario,
            ST.NOME AS situacao,
            U.DTUPDATE AS dtUpdate,
            U.UUIDUSUARIO AS uuidUsuario,
            ISNULL(U.FLCADEIRANTE, 0) AS flCadeirante,
            CASE ISNULL(U.FLCADEIRANTE, 0) WHEN 0 THEN 'NAO' ELSE 'SIM' END AS flCadeiranteStr,
            ISNULL(U.NOTIFYWPP, 0) AS notifyWpp,
            CASE ISNULL(U.NOTIFYWPP, 0) WHEN 0 THEN 'NAO' ELSE 'SIM' END AS notifyWppStr,
            (SELECT MIN(DTACAO) FROM MLLOG WHERE MLLOG.ID = U.IDUSUARIO) AS dtInc,
            COUNT(*) OVER() AS totalRecords
          FROM MLUSUARIO U
          JOIN MLSTUSUARIO ST ON ISNULL(U.STUSUARIO, 0) = ST.IDSTUSUARIO
          ${whereClause}
          ORDER BY U.IDUSUARIO DESC
          OFFSET @${offsetIdx} ROWS FETCH NEXT @${limitIdx} ROWS ONLY
        `;

        const rows = await this.dataSource.query(sql, params);
        const total = rows.length > 0 ? Number(rows[0].totalRecords) : 0;

        return {
            data: rows.map(({ totalRecords, ...item }) => item),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async findOne(idUsuario: number) {
        const [usuario] = await this.dataSource.query(
            `SELECT
                IDUSUARIO AS idUsuario, NMUSUARIO AS nmUsuario, TELEFONE AS telefone,
                SYSTEMOP AS systemOp, VERSIONOP AS versionOp, STUSUARIO AS stUsuario,
                DTUPDATE AS dtUpdate, FLCADEIRANTE AS flCadeirante, NOTIFYWPP AS notifyWpp,
                UUIDUSUARIO AS uuidUsuario, IDPARENTMCM AS idParentMcm
              FROM MLUSUARIO
              WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!usuario) {
            throw new NotFoundException(`Usuário ${idUsuario} não encontrado.`);
        }

        const mcms = await this.dataSource.query(
            `SELECT
                MCM.IDMCM AS idMcm, MCM.DSMCM AS dsMcm, MCM.IP AS ip,
                UE.IDENDERECO AS idEndereco,
                ISNULL(GU.FLUSERADM, 0) AS flUserAdm,
                GU.IDGRUPOUSUARIO AS idGrupoUsuario,
                GU.STUSUARIO AS stUsuario,
                ST.NOME AS statusNome,
                GU.UUIDUSUARIOMCM AS uuidUsuarioMcm
              FROM MLGRUPOUSUARIO_MLUSUARIO GU
              JOIN MLSTUSUARIO ST ON ISNULL(GU.STUSUARIO, 0) = ST.IDSTUSUARIO
              JOIN MLGRUPOUSUARIO GRUS ON GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO
              JOIN MLUNIDADELOGICA UL ON GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
              JOIN MLMODULE MD ON UL.IDMODULE = MD.IDMODULE
              JOIN MLMCM MCM ON MD.IDMCM = MCM.IDMCM
              JOIN MLUSUARIO_MLENDERECO UE ON UE.IDUSUARIO = GU.IDUSUARIO AND UE.IDMCM = MCM.IDMCM
              WHERE GU.IDUSUARIO = @0`,
            [idUsuario],
        );

        const complementos = await this.dataSource.query(
            `SELECT DISTINCT
                C.IDCOMPLEMENTO AS idComplemento,
                C.IDENDERECO AS idEndereco,
                C.IDTIPOCOMPLEMENTO AS idTipoComplemento,
                T.DSCOMPLEMENTO AS dsComplemento,
                C.ORDEM AS ordem,
                UPPER(C.VLCOMPLEMENTO) AS vlComplemento,
                UE.IDMCM AS idMcm
              FROM MLCOMPLEMENTO C
              JOIN MLTIPOCOMPLEMENTO T ON C.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO
              JOIN MLUSUARIO_MLENDERECO UE ON UE.IDENDERECO = C.IDENDERECO
              WHERE UE.IDUSUARIO = @0
              ORDER BY C.ORDEM`,
            [idUsuario],
        );

        return {
            ...usuario,
            mcms: mcms.map((mcm: any) => ({
                ...mcm,
                complementos: complementos.filter((c: any) => c.idMcm === mcm.idMcm),
            })),
        };
    }

    async create2(dto: CreateUsuarioDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        let idUsuario: number;
        const mcmsParaSincronizar: number[] = [];

        try {
            const idParentMcm = dto.mcms[0].idMcm;

            const [insertedUser] = await queryRunner.query(
                `INSERT INTO MLUSUARIO (
                    NMUSUARIO, TELEFONE, FLCADEIRANTE, NOTIFYWPP, STUSUARIO,
                    TOKEN, IDPARENTMCM, DTUPDATE
                )
                VALUES (@0, @1, @2, @3, @4, 'INTEGRADOR', @5, GETUTCDATE());

                SELECT CAST(SCOPE_IDENTITY() AS INT) AS idUsuario;`,
                [
                    dto.nmUsuario,
                    dto.telefone,
                    dto.flCadeirante ?? 0,
                    dto.notifyWpp ?? 0,
                    dto.stUsuario ?? 0,
                    idParentMcm,
                ],
            );

            idUsuario = insertedUser.idUsuario;

            for (const vinculo of dto.mcms) {
                await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                mcmsParaSincronizar.push(vinculo.idMcm);
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

        // Disparo pós-commit equivalente ao SendCommand do Delphi
        await this.notificarMcms(mcmsParaSincronizar);

        return this.findOne(idUsuario);
    }

    async update2(idUsuario: number, dto: UpdateUsuarioDto) {
        await this.findOne(idUsuario);

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        const mcmsParaSincronizar: number[] = [];

        try {
            await queryRunner.query(
                `UPDATE MLUSUARIO SET
                  NMUSUARIO = COALESCE(@0, NMUSUARIO),
                  TELEFONE = COALESCE(@1, TELEFONE),
                  FLCADEIRANTE = COALESCE(@2, FLCADEIRANTE),
                  NOTIFYWPP = COALESCE(@3, NOTIFYWPP),
                  STUSUARIO = COALESCE(@4, STUSUARIO),
                  DTUPDATE = GETUTCDATE()
                WHERE IDUSUARIO = @5`,
                [
                    dto.nmUsuario ?? null,
                    dto.telefone ?? null,
                    dto.flCadeirante ?? null,
                    dto.notifyWpp ?? null,
                    dto.stUsuario ?? null,
                    idUsuario,
                ],
            );

            if (dto.mcms?.length) {
                for (const vinculo of dto.mcms) {
                    await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                    mcmsParaSincronizar.push(vinculo.idMcm);
                }
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

        await this.notificarMcms(mcmsParaSincronizar);

        return this.findOne(idUsuario);
    }

    /**
- Reproduz a lógica completa de fduMCM + fduComplemento + MLUSUARIOADMACESSO
     */
    private async upsertVinculoMcm(
        queryRunner: QueryRunner,
        idUsuario: number,
        vinculo: UsuarioMcmVinculoDto,
    ) {
        let idEnderecoUsuario: number;

        // 1. Busca o grupo vinculado ao MCM (usado tanto no INSERT quanto em MLUSUARIOADMACESSO)
        const [grupoRow] = await queryRunner.query(
            `SELECT TOP 1 GU.IDGRUPOUSUARIO AS idGrupoUsuario
         FROM MLGRUPOUSUARIO GU WITH (NOLOCK)
         JOIN MLUNIDADELOGICA UL WITH (NOLOCK) ON GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
         JOIN MLMODULE MD WITH (NOLOCK) ON MD.IDMODULE = UL.IDMODULE
         JOIN MLMCM MCM WITH (NOLOCK) ON MCM.IDMCM = MD.IDMCM
         WHERE MCM.IDMCM = @0`,
            [vinculo.idMcm],
        );

        const idGrupoUsuario = vinculo.idGrupoUsuario ?? grupoRow?.idGrupoUsuario;

        // 2. Verifica se já existe vínculo no banco (por UUID ou por IDUSUARIO + IDGRUPOUSUARIO)
        const [existingVinculo] = await queryRunner.query(
            `SELECT TOP 1 IDGRUPOUSUARIO, IDUSUARIO
         FROM MLGRUPOUSUARIO_MLUSUARIO WITH (UPDLOCK, HOLDLOCK)
         WHERE (@0 IS NOT NULL AND UUIDUSUARIOMCM = @0)
            OR (IDUSUARIO = @1 AND IDGRUPOUSUARIO = @2)`,
            [vinculo.uuidUsuarioMcm ?? null, idUsuario, idGrupoUsuario],
        );

        if (existingVinculo) {
            // UPDATE
            await queryRunner.query(
                `UPDATE MLGRUPOUSUARIO_MLUSUARIO
             SET FLUSERADM = @0,
                 STUSUARIO = @1
             WHERE IDUSUARIO = @2
               AND IDGRUPOUSUARIO = @3`,
                [vinculo.flUserAdm, vinculo.stUsuario, idUsuario, idGrupoUsuario],
            );

            const [ue] = await queryRunner.query(
                `SELECT TOP 1 IDENDERECO AS idEndereco
             FROM MLUSUARIO_MLENDERECO
             WHERE IDUSUARIO = @0 AND IDMCM = @1`,
                [idUsuario, vinculo.idMcm],
            );

            idEnderecoUsuario = ue?.idEndereco;
        } else {
            // INSERT do vínculo
            await queryRunner.query(
                `INSERT INTO MLGRUPOUSUARIO_MLUSUARIO (IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, STUSUARIO)
             VALUES (@0, @1, @2, @3)`,
                [idGrupoUsuario, idUsuario, vinculo.flUserAdm, vinculo.stUsuario],
            );
        }

        // 3. Garante o endereço clonado do MCM caso ainda não exista para o usuário
        if (!idEnderecoUsuario) {
            const [insertedEnd] = await queryRunner.query(
                `INSERT INTO MLENDERECO (IDCIDADE, LOGRADOURO, NUMERO, COMPLEMENTO, BAIRRO, CEP)
             SELECT E.IDCIDADE, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP
             FROM MLMCM M
             JOIN MLENDERECO E ON E.IDENDERECO = M.IDENDERECO
             WHERE M.IDMCM = @0;

             SELECT CAST(SCOPE_IDENTITY() AS INT) AS idEndereco;`,
                [vinculo.idMcm],
            );

            idEnderecoUsuario = insertedEnd.idEndereco;

            await queryRunner.query(
                `INSERT INTO MLUSUARIO_MLENDERECO (IDENDERECO, IDUSUARIO, IDMCM)
             VALUES (@0, @1, @2)`,
                [idEnderecoUsuario, idUsuario, vinculo.idMcm],
            );
        }

        // 4. Regra de acesso administrativo (7 dias da semana, 00:00 às 23:59)
        if (vinculo.flUserAdm === 1) {
            const [existsAdm] = await queryRunner.query(
                `SELECT TOP 1 1 AS ok
             FROM MLUSUARIOADMACESSO
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`,
                [idUsuario, idGrupoUsuario],
            );

            if (!existsAdm) {
                for (let dia = 1; dia <= 7; dia++) {
                    await queryRunner.query(
                        `INSERT INTO MLUSUARIOADMACESSO (IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM)
                     VALUES (@0, @1, @2, '00:00', '23:59')`,
                        [idUsuario, idGrupoUsuario, String(dia)],
                    );
                }
            }
        } else {
            await queryRunner.query(
                `DELETE FROM MLUSUARIOADMACESSO
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`,
                [idUsuario, idGrupoUsuario],
            );
        }

        // Persistência dos complementos (fduComplemento)
        for (const comp of vinculo.complementos ?? []) {
            const [existingComp] = await queryRunner.query(
                `SELECT TOP 1 IDCOMPLEMENTO AS idComplemento
         FROM MLCOMPLEMENTO WITH (UPDLOCK, HOLDLOCK)
         WHERE (@0 IS NOT NULL AND IDCOMPLEMENTO = @0)
            OR (IDENDERECO = @1 AND IDTIPOCOMPLEMENTO = @2 AND ORDEM = @3)`,
                [
                    comp.idComplemento ?? null,
                    idEnderecoUsuario,
                    comp.idTipoComplemento,
                    comp.ordem,
                ],
            );

            if (existingComp?.idComplemento) {
                await queryRunner.query(
                    `UPDATE MLCOMPLEMENTO
             SET VLCOMPLEMENTO = @0,
                 ORDEM = @1
             WHERE IDCOMPLEMENTO = @2`,
                    [comp.vlComplemento, comp.ordem, existingComp.idComplemento],
                );
            } else {
                await queryRunner.query(
                    `INSERT INTO MLCOMPLEMENTO (IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, ORDEM)
             VALUES (@0, @1, @2, @3)`,
                    [idEnderecoUsuario, comp.idTipoComplemento, comp.vlComplemento, comp.ordem],
                );
            }
        }
    }

    /**
- Notifica cada locker via /v1/mlproxy/action após o commit
     */
    private async notificarMcms(idsMcm: number[]) {
        const uniqueIds = [...new Set(idsMcm)];
        if (!uniqueIds.length) return;

        const mcms: Array<{ idMcm: number; ip: string }> = await this.dataSource.query(
            `SELECT IDMCM AS idMcm, IP AS ip FROM MLMCM WHERE IDMCM IN (${uniqueIds.join(',')}) AND IP IS NOT NULL`,
        );

        await Promise.allSettled(
            mcms.map(async (mcm) => {
                const tid = Math.floor(Math.random() * 2_147_483_647);
                const url = `http://${mcm.ip}/v1/mlproxy/action`;
                const body = { tid, action: 0, args: {} };

                try {
                    await firstValueFrom(this.httpService.post(url, body, { timeout: 5000 }));
                } catch (err) {
                    const message = err instanceof Error ? err.message : String(err);
                    this.logger.warn(`Falha ao sincronizar MCM ${mcm.idMcm} (${mcm.ip}): ${message}`);
                }

            }),
        );
    }

    // --- Endpoints de Lookup para o React ---

    async listMcmsAtivos() {
        return this.dataSource.query(
            `SELECT DISTINCT
                MCM.IDMCM AS idMcm, MCM.DSMCM AS dsMcm, MCM.IDENDERECO AS idEndereco,
                GRUS.IDGRUPOUSUARIO AS idGrupoUsuario
              FROM MLMCM MCM
              JOIN MLENDERECO E ON MCM.IDENDERECO = E.IDENDERECO
              JOIN MLMODULE MD ON MD.IDMCM = MCM.IDMCM
              JOIN MLUNIDADELOGICA UL ON UL.IDMODULE = MD.IDMODULE
              JOIN MLGRUPOUSUARIO GRUS ON GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
              WHERE MCM.IP IS NOT NULL AND MCM.STMCM = 0
              ORDER BY MCM.DSMCM`,
        );
    }

    async getComplementosConfigMcm(idMcm: number) {
        const tipos = await this.dataSource.query(
            `SELECT
                TC.IDTIPOCOMPLEMENTO AS idTipoComplemento,
                TC.ORDEM AS ordem,
                T.DSCOMPLEMENTO AS dsComplemento,
                M.IDENDERECO AS idEndereco
              FROM MLMCM M
              JOIN MLMCM_MLTIPOCOMPLEMENTO TC ON M.IDMCM = TC.IDMCM
              JOIN MLTIPOCOMPLEMENTO T ON TC.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO
              WHERE M.IDMCM = @0
              ORDER BY TC.ORDEM`,
            [idMcm],
        );

        if (!tipos.length) return [];

        const idEndereco = tipos[0].idEndereco;
        const padroes = await this.dataSource.query(
            `SELECT IDTIPOCOMPLEMENTO AS idTipoComplemento, VLCOMPLEMENTO AS vlComplemento
               FROM MLMCM_COMPLEMENTOPADRAO
               WHERE IDENDERECO = @0
               ORDER BY VLCOMPLEMENTO`,
            [idEndereco],
        );

        return tipos.map((t: any) => ({
            idTipoComplemento: t.idTipoComplemento,
            dsComplemento: t.dsComplemento,
            ordem: t.ordem,
            valoresPadrao: padroes
                .filter((p: any) => p.idTipoComplemento === t.idTipoComplemento)
                .map((p: any) => p.vlComplemento),
        }));
    }

    async listStatusUsuario() {
        return this.dataSource.query(
            `SELECT IDSTUSUARIO AS idStUsuario, NOME AS nome FROM MLSTUSUARIO ORDER BY IDSTUSUARIO`,
        );
    }
}
