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
var CondoAdminLegacyUserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminLegacyUserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_user_remove_service_1 = require("../app-bff/app-bff-user-remove.service");
const condo_admin_user_command_service_1 = require("./condo-admin-user-command.service");
const condo_admin_user_query_service_1 = require("./condo-admin-user-query.service");
const condo_admin_user_access_service_1 = require("./condo-admin-user-access.service");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
const rxjs_1 = require("rxjs");
const axios_1 = require("@nestjs/axios");
let CondoAdminLegacyUserService = CondoAdminLegacyUserService_1 = class CondoAdminLegacyUserService {
    constructor(dataSource, commands, dispatch, remover, httpService) {
        this.dataSource = dataSource;
        this.commands = commands;
        this.dispatch = dispatch;
        this.remover = remover;
        this.httpService = httpService;
        this.logger = new common_1.Logger(CondoAdminLegacyUserService_1.name);
    }
    async listKinds(condoId, scopedCondoIds) {
        const condo = await this.readCondo(condoId, scopedCondoIds);
        return { condoId: condo.idInstall, kinds: condo.kinds };
    }
    async create(input, scopedCondoIds) {
        const phone = CondoAdminLegacyUserService_1.digits(input?.phone);
        if (phone.length < CondoAdminLegacyUserService_1.MIN_PHONE_LENGTH)
            throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError('Telefone inválido');
        const name = String(input?.name ?? '').trim();
        if (!name)
            throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError('Nome não informado');
        const condo = await this.readCondo(input?.condoId, scopedCondoIds);
        const mcms = CondoAdminLegacyUserService_1.activeMcms(condo.mcms);
        const unit = this.parseKinds(condo, input?.kinds);
        this.validate(condo, unit, new Set(unit.keys()));
        const { idUsuario, reactivated } = await this.dataSource.transaction(async (tx) => {
            const same = await this.findSame(tx, condo, phone, name, unit);
            if (same.some((user) => user.active))
                throw new condo_admin_user_access_service_1.CondoAdminUserConflictError(CondoAdminLegacyUserService_1.DUPLICATE);
            const id = same.length
                ? Math.max(...same.map((user) => user.idUsuario))
                : await this.insertUser(tx, phone, name, mcms[0].idMcm);
            if (same.length)
                await this.reactivate(tx, id, condo);
            for (const mcm of mcms)
                await this.commands.enroll(tx, id, mcm.idMcm);
            await this.writeKinds(tx, id, condo, unit);
            await this.dispatch.enqueue(tx, 'users', { idUsuario: id }, CondoAdminLegacyUserService_1.TASK_NOTE);
            return { idUsuario: id, reactivated: same.length > 0 };
        });
        this.logger.log(`Morador ${idUsuario} ${reactivated ? 'reativado' : 'cadastrado'} no condomínio ${condo.idInstall}`);
        return { ...(await this.read(idUsuario, condo)), reactivated };
    }
    async update(idUsuario, input, scopedCondoIds) {
        const condo = await this.readCondo(input?.condoId, scopedCondoIds);
        const user = await this.readUser(idUsuario, condo);
        if (CondoAdminLegacyUserService_1.digits(input?.phone) !== CondoAdminLegacyUserService_1.digits(user.phone))
            throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError('O telefone não pode ser alterado');
        const name = String(input?.name ?? '').trim();
        if (!name)
            throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError('Nome não informado');
        const sent = this.parseKinds(condo, input?.kinds);
        const current = (await this.unitsOf(this.dataSource.manager, [user.idUsuario], condo)).get(user.idUsuario) ?? new Map();
        const changed = new Map([...sent].filter(([kindId, value]) => value !== (current.get(kindId) ?? '')));
        this.validate(condo, changed, new Set(changed.keys()));
        const unit = new Map([...current, ...changed]);
        const sameKey = CondoAdminLegacyUserService_1.normalize(name) === CondoAdminLegacyUserService_1.normalize(user.name)
            && !changed.size;
        await this.dataSource.transaction(async (tx) => {
            if (!sameKey) {
                const same = await this.findSame(tx, condo, CondoAdminLegacyUserService_1.digits(user.phone), name, unit);
                if (same.some((other) => other.active && other.idUsuario !== user.idUsuario))
                    throw new condo_admin_user_access_service_1.CondoAdminUserConflictError(CondoAdminLegacyUserService_1.DUPLICATE);
            }
            await tx.query(`
                UPDATE MLUSUARIO SET NMUSUARIO = @0, IDREST = @1 WHERE IDUSUARIO = @2
            `, [name.toUpperCase(), CondoAdminLegacyUserService_1.ORIGEM_FRONT, user.idUsuario]);
            await this.writeKinds(tx, user.idUsuario, condo, changed);
            await this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminLegacyUserService_1.TASK_NOTE);
        });
        return this.read(user.idUsuario, condo);
    }
    async remove(idUsuario, condoId, scopedCondoIds) {
        const condo = await this.readCondo(condoId, scopedCondoIds);
        const user = await this.readUser(idUsuario, condo);
        await this.remover.remove({
            userId: String(user.idUsuario),
            mcmIds: condo.mcms.map((mcm) => mcm.idMcm),
        });
    }
    async readCondo(condoId, scopedCondoIds) {
        const idInstall = Number(condoId);
        if (!Number.isInteger(idInstall) || idInstall <= 0 || scopedCondoIds?.length === 0)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Condomínio não localizado');
        const params = [idInstall];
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
        if (!rows?.length)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Condomínio não localizado');
        const mcms = rows
            .filter((row) => row.IDMCM !== null && row.IDMCM !== undefined)
            .map((row) => ({ idMcm: Number(row.IDMCM), stMcm: Number(row.STMCM) }));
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
        const kinds = new Map();
        const byMcm = new Map(mcms.map((mcm) => [mcm.idMcm, { kinds: new Set(), standard: new Map() }]));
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
            if (row.ORIGEM !== 'P')
                continue;
            if (Number(row.SOMENTENUMERO) === 1) {
                kind.onlyNumber = true;
                continue;
            }
            const value = String(row.VLCOMPLEMENTO ?? '').trim();
            if (!value)
                continue;
            mcm.standard.set(id, [...(mcm.standard.get(id) ?? []), value]);
            if (!kind.values.includes(value))
                kind.values.push(value);
        }
        return {
            idInstall,
            mcms,
            byMcm,
            kinds: [...kinds.values()]
                .sort((a, b) => a.order - b.order || a.id - b.id)
                .map(({ id, name, onlyNumber, values }, index, all) => ({
                id, name, onlyNumber, freeText: index === all.length - 1, values: onlyNumber ? [] : values,
            })),
        };
    }
    async readUser(idUsuario, condo) {
        const id = Number(idUsuario);
        if (!Number.isInteger(id) || id <= 0 || !condo.mcms.length)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Usuário não localizado');
        const [row] = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE
            FROM MLUSUARIO U WITH(NOLOCK)
            WHERE U.IDUSUARIO = @0 AND EXISTS (
                SELECT 1
                FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE GU.IDUSUARIO = U.IDUSUARIO AND MD.IDMCM IN ( ${CondoAdminLegacyUserService_1.mcmList(condo)} )
            )
        `, [id]) ?? [];
        if (!row)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Usuário não localizado');
        return { idUsuario: Number(row.IDUSUARIO), name: row.NMUSUARIO ?? '', phone: row.TELEFONE ?? '' };
    }
    async read(idUsuario, condo) {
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
    async findSame(tx, condo, phone, name, unit) {
        if (!condo.mcms.length)
            return [];
        const candidates = await tx.query(`
            SELECT U.IDUSUARIO,
                   MAX(CASE WHEN ISNULL(U.STUSUARIO, 0) = 0 AND ISNULL(GU.STUSUARIO, 0) = 0 THEN 1 ELSE 0 END) active
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE U.TELEFONE = @0 AND UPPER(LTRIM(RTRIM(U.NMUSUARIO))) = @1
                AND MD.IDMCM IN ( ${CondoAdminLegacyUserService_1.mcmList(condo)} )
            GROUP BY U.IDUSUARIO
        `, [phone, CondoAdminLegacyUserService_1.normalize(name)]) ?? [];
        if (!candidates.length)
            return [];
        const units = await this.unitsOf(tx, candidates.map((row) => Number(row.IDUSUARIO)), condo);
        return candidates
            .map((row) => ({ idUsuario: Number(row.IDUSUARIO), active: Number(row.active) === 1 }))
            .filter((user) => condo.kinds.every((kind) => CondoAdminLegacyUserService_1.normalize(units.get(user.idUsuario)?.get(kind.id))
            === CondoAdminLegacyUserService_1.normalize(unit.get(kind.id))));
    }
    async unitsOf(manager, ids, condo) {
        const units = new Map(ids.map((id) => [id, new Map()]));
        if (!ids.length || !condo.mcms.length)
            return units;
        const rows = await manager.query(`
            SELECT UE.IDUSUARIO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO
            FROM MLUSUARIO_MLENDERECO UE
                JOIN MLCOMPLEMENTO C ON ( C.IDENDERECO = UE.IDENDERECO )
            WHERE UE.IDUSUARIO IN ( ${ids.join(', ')} )
                AND UE.IDMCM IN ( ${CondoAdminLegacyUserService_1.mcmList(condo)} )
            ORDER BY UE.IDMCM, UE.IDENDERECO
        `) ?? [];
        for (const row of rows) {
            const unit = units.get(Number(row.IDUSUARIO));
            const kindId = Number(row.IDTIPOCOMPLEMENTO);
            const value = String(row.VLCOMPLEMENTO ?? '').trim();
            if (value && !unit.get(kindId))
                unit.set(kindId, value);
        }
        return units;
    }
    async insertUser(tx, phone, name, idMcm) {
        const code = Array.from({ length: 6 }, () => (0, crypto_1.randomInt)(9)).join('');
        const [inserted] = await tx.query(`
            INSERT INTO MLUSUARIO ( NMUSUARIO, TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, GUID, IDREST )
            VALUES ( @0, @1, @2, GETUTCDATE(), @3, @4, @5, @6 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [
            name.toUpperCase(),
            phone,
            (0, crypto_1.createHash)('sha256').update(`${phone}${code}`).digest('hex'),
            idMcm,
            code,
            (0, crypto_1.randomUUID)().toUpperCase(),
            CondoAdminLegacyUserService_1.ORIGEM_FRONT,
        ]) ?? [];
        const idUsuario = Number(inserted?.ID);
        if (!idUsuario)
            throw new Error('Erro na gravação do usuário');
        return idUsuario;
    }
    async reactivate(tx, idUsuario, condo) {
        await tx.query(`
            UPDATE MLUSUARIO SET STUSUARIO = @1, IDREST = @2
            WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) <> @1
        `, [idUsuario, CondoAdminLegacyUserService_1.ACTIVE, CondoAdminLegacyUserService_1.ORIGEM_FRONT]);
        await tx.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDREST = @2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND ISNULL(GU.STUSUARIO, 0) <> @1
                AND MD.IDMCM IN ( ${CondoAdminLegacyUserService_1.mcmList(condo)} )
        `, [idUsuario, CondoAdminLegacyUserService_1.ACTIVE, CondoAdminLegacyUserService_1.ORIGEM_FRONT]);
    }
    async writeKinds(tx, idUsuario, condo, unit) {
        for (const mcm of condo.mcms) {
            const accepted = condo.byMcm.get(mcm.idMcm).kinds;
            for (const [kindId, value] of unit) {
                if (!accepted.has(kindId))
                    continue;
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
                `, [value, CondoAdminLegacyUserService_1.ORIGEM_FRONT, idUsuario, mcm.idMcm, kindId]);
            }
        }
    }
    parseKinds(condo, kinds) {
        const unit = new Map();
        for (const kind of kinds ?? []) {
            const kindId = Number(kind?.kindId);
            if (!condo.kinds.some((item) => item.id === kindId))
                throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError(`Complemento ${kind?.kindId} não é do condomínio`);
            if (unit.has(kindId))
                throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError(`Complemento ${kindId} repetido`);
            unit.set(kindId, String(kind?.value ?? '').trim());
        }
        return unit;
    }
    validate(condo, unit, kindIds) {
        for (const [kindId, value] of unit) {
            if (!kindIds.has(kindId) || !value)
                continue;
            const kind = condo.kinds.find((item) => item.id === kindId);
            if (kind.onlyNumber) {
                if (!/^\d+$/.test(value) || Number(value) === 0)
                    throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError(`${kind.name} aceita só número`);
                continue;
            }
            if (kind.freeText)
                continue;
            for (const mcm of condo.byMcm.values()) {
                const standard = mcm.standard.get(kindId);
                if (standard?.length && !standard.includes(value))
                    throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError(`${kind.name} fora do padrão definido`);
            }
        }
    }
    static activeMcms(mcms) {
        if (!mcms.length)
            throw new condo_admin_user_command_service_1.CondoAdminUserRefusedError('Condomínio sem modulocker');
        const first = mcms.findIndex((mcm) => mcm.stMcm === 0);
        if (first < 0)
            throw new condo_admin_user_access_service_1.CondoAdminUserConflictError('Condomínio Desativado');
        return mcms.slice(first);
    }
    static mcmList(condo) {
        return condo.mcms.map((mcm) => mcm.idMcm).join(', ');
    }
    static digits(value) {
        return String(value ?? '').replace(/\D/g, '');
    }
    static normalize(value) {
        return String(value ?? '').trim().toUpperCase();
    }
    async findAll(query) {
        const page = Math.max(1, query.page ?? 1);
        const limit = Math.min(200, Math.max(1, query.limit ?? 50));
        const offset = (page - 1) * limit;
        const filter = query.filter?.trim() ?? '';
        const params = [];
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
    async findOne(idUsuario) {
        const [usuario] = await this.dataSource.query(`SELECT
                IDUSUARIO AS idUsuario, NMUSUARIO AS nmUsuario, TELEFONE AS telefone,
                SYSTEMOP AS systemOp, VERSIONOP AS versionOp, STUSUARIO AS stUsuario,
                DTUPDATE AS dtUpdate, FLCADEIRANTE AS flCadeirante, NOTIFYWPP AS notifyWpp,
                UUIDUSUARIO AS uuidUsuario, IDPARENTMCM AS idParentMcm
              FROM MLUSUARIO
              WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!usuario) {
            throw new common_1.NotFoundException(`Usuário ${idUsuario} não encontrado.`);
        }
        const mcms = await this.dataSource.query(`SELECT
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
              WHERE GU.IDUSUARIO = @0`, [idUsuario]);
        const complementos = await this.dataSource.query(`SELECT DISTINCT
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
              ORDER BY C.ORDEM`, [idUsuario]);
        return {
            ...usuario,
            mcms: mcms.map((mcm) => ({
                ...mcm,
                complementos: complementos.filter((c) => c.idMcm === mcm.idMcm),
            })),
        };
    }
    async create2(dto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        let idUsuario;
        const mcmsParaSincronizar = [];
        try {
            const idParentMcm = dto.mcms[0].idMcm;
            const [insertedUser] = await queryRunner.query(`INSERT INTO MLUSUARIO (
                    NMUSUARIO, TELEFONE, FLCADEIRANTE, NOTIFYWPP, STUSUARIO,
                    TOKEN, IDPARENTMCM, DTUPDATE
                )
                VALUES (@0, @1, @2, @3, @4, 'INTEGRADOR', @5, GETUTCDATE());

                SELECT CAST(SCOPE_IDENTITY() AS INT) AS idUsuario;`, [
                dto.nmUsuario,
                dto.telefone,
                dto.flCadeirante ?? 0,
                dto.notifyWpp ?? 0,
                dto.stUsuario ?? 0,
                idParentMcm,
            ]);
            idUsuario = insertedUser.idUsuario;
            for (const vinculo of dto.mcms) {
                await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                mcmsParaSincronizar.push(vinculo.idMcm);
            }
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
        await this.notificarMcms(mcmsParaSincronizar);
        return this.findOne(idUsuario);
    }
    async update2(idUsuario, dto) {
        await this.findOne(idUsuario);
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        const mcmsParaSincronizar = [];
        try {
            await queryRunner.query(`UPDATE MLUSUARIO SET
                  NMUSUARIO = COALESCE(@0, NMUSUARIO),
                  TELEFONE = COALESCE(@1, TELEFONE),
                  FLCADEIRANTE = COALESCE(@2, FLCADEIRANTE),
                  NOTIFYWPP = COALESCE(@3, NOTIFYWPP),
                  STUSUARIO = COALESCE(@4, STUSUARIO),
                  DTUPDATE = GETUTCDATE()
                WHERE IDUSUARIO = @5`, [
                dto.nmUsuario ?? null,
                dto.telefone ?? null,
                dto.flCadeirante ?? null,
                dto.notifyWpp ?? null,
                dto.stUsuario ?? null,
                idUsuario,
            ]);
            if (dto.mcms?.length) {
                for (const vinculo of dto.mcms) {
                    await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                    mcmsParaSincronizar.push(vinculo.idMcm);
                }
            }
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
        await this.notificarMcms(mcmsParaSincronizar);
        return this.findOne(idUsuario);
    }
    async upsertVinculoMcm(queryRunner, idUsuario, vinculo) {
        let idEnderecoUsuario;
        const [grupoRow] = await queryRunner.query(`SELECT TOP 1 GU.IDGRUPOUSUARIO AS idGrupoUsuario
         FROM MLGRUPOUSUARIO GU WITH (NOLOCK)
         JOIN MLUNIDADELOGICA UL WITH (NOLOCK) ON GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
         JOIN MLMODULE MD WITH (NOLOCK) ON MD.IDMODULE = UL.IDMODULE
         JOIN MLMCM MCM WITH (NOLOCK) ON MCM.IDMCM = MD.IDMCM
         WHERE MCM.IDMCM = @0`, [vinculo.idMcm]);
        const idGrupoUsuario = vinculo.idGrupoUsuario ?? grupoRow?.idGrupoUsuario;
        const [existingVinculo] = await queryRunner.query(`SELECT TOP 1 IDGRUPOUSUARIO, IDUSUARIO
         FROM MLGRUPOUSUARIO_MLUSUARIO WITH (UPDLOCK, HOLDLOCK)
         WHERE (@0 IS NOT NULL AND UUIDUSUARIOMCM = @0)
            OR (IDUSUARIO = @1 AND IDGRUPOUSUARIO = @2)`, [vinculo.uuidUsuarioMcm ?? null, idUsuario, idGrupoUsuario]);
        if (existingVinculo) {
            await queryRunner.query(`UPDATE MLGRUPOUSUARIO_MLUSUARIO
             SET FLUSERADM = @0,
                 STUSUARIO = @1
             WHERE IDUSUARIO = @2
               AND IDGRUPOUSUARIO = @3`, [vinculo.flUserAdm, vinculo.stUsuario, idUsuario, idGrupoUsuario]);
            const [ue] = await queryRunner.query(`SELECT TOP 1 IDENDERECO AS idEndereco
             FROM MLUSUARIO_MLENDERECO
             WHERE IDUSUARIO = @0 AND IDMCM = @1`, [idUsuario, vinculo.idMcm]);
            idEnderecoUsuario = ue?.idEndereco;
        }
        else {
            await queryRunner.query(`INSERT INTO MLGRUPOUSUARIO_MLUSUARIO (IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, STUSUARIO)
             VALUES (@0, @1, @2, @3)`, [idGrupoUsuario, idUsuario, vinculo.flUserAdm, vinculo.stUsuario]);
        }
        if (!idEnderecoUsuario) {
            const [insertedEnd] = await queryRunner.query(`INSERT INTO MLENDERECO (IDCIDADE, LOGRADOURO, NUMERO, COMPLEMENTO, BAIRRO, CEP)
             SELECT E.IDCIDADE, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP
             FROM MLMCM M
             JOIN MLENDERECO E ON E.IDENDERECO = M.IDENDERECO
             WHERE M.IDMCM = @0;

             SELECT CAST(SCOPE_IDENTITY() AS INT) AS idEndereco;`, [vinculo.idMcm]);
            idEnderecoUsuario = insertedEnd.idEndereco;
            await queryRunner.query(`INSERT INTO MLUSUARIO_MLENDERECO (IDENDERECO, IDUSUARIO, IDMCM)
             VALUES (@0, @1, @2)`, [idEnderecoUsuario, idUsuario, vinculo.idMcm]);
        }
        if (vinculo.flUserAdm === 1) {
            const [existsAdm] = await queryRunner.query(`SELECT TOP 1 1 AS ok
             FROM MLUSUARIOADMACESSO
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`, [idUsuario, idGrupoUsuario]);
            if (!existsAdm) {
                for (let dia = 1; dia <= 7; dia++) {
                    await queryRunner.query(`INSERT INTO MLUSUARIOADMACESSO (IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM)
                     VALUES (@0, @1, @2, '00:00', '23:59')`, [idUsuario, idGrupoUsuario, String(dia)]);
                }
            }
        }
        else {
            await queryRunner.query(`DELETE FROM MLUSUARIOADMACESSO
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`, [idUsuario, idGrupoUsuario]);
        }
        for (const comp of vinculo.complementos ?? []) {
            const [existingComp] = await queryRunner.query(`SELECT TOP 1 IDCOMPLEMENTO AS idComplemento
         FROM MLCOMPLEMENTO WITH (UPDLOCK, HOLDLOCK)
         WHERE (@0 IS NOT NULL AND IDCOMPLEMENTO = @0)
            OR (IDENDERECO = @1 AND IDTIPOCOMPLEMENTO = @2 AND ORDEM = @3)`, [
                comp.idComplemento ?? null,
                idEnderecoUsuario,
                comp.idTipoComplemento,
                comp.ordem,
            ]);
            if (existingComp?.idComplemento) {
                await queryRunner.query(`UPDATE MLCOMPLEMENTO
             SET VLCOMPLEMENTO = @0,
                 ORDEM = @1
             WHERE IDCOMPLEMENTO = @2`, [comp.vlComplemento, comp.ordem, existingComp.idComplemento]);
            }
            else {
                await queryRunner.query(`INSERT INTO MLCOMPLEMENTO (IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, ORDEM)
             VALUES (@0, @1, @2, @3)`, [idEnderecoUsuario, comp.idTipoComplemento, comp.vlComplemento, comp.ordem]);
            }
        }
    }
    async notificarMcms(idsMcm) {
        const uniqueIds = [...new Set(idsMcm)];
        if (!uniqueIds.length)
            return;
        const mcms = await this.dataSource.query(`SELECT IDMCM AS idMcm, IP AS ip FROM MLMCM WHERE IDMCM IN (${uniqueIds.join(',')}) AND IP IS NOT NULL`);
        await Promise.allSettled(mcms.map(async (mcm) => {
            const tid = Math.floor(Math.random() * 2_147_483_647);
            const url = `http://${mcm.ip}/v1/mlproxy/action`;
            const body = { tid, action: 0, args: {} };
            try {
                await (0, rxjs_1.firstValueFrom)(this.httpService.post(url, body, { timeout: 5000 }));
            }
            catch (err) {
                const message = err instanceof Error ? err.message : String(err);
                this.logger.warn(`Falha ao sincronizar MCM ${mcm.idMcm} (${mcm.ip}): ${message}`);
            }
        }));
    }
    async listMcmsAtivos() {
        return this.dataSource.query(`SELECT DISTINCT
                MCM.IDMCM AS idMcm, MCM.DSMCM AS dsMcm, MCM.IDENDERECO AS idEndereco,
                GRUS.IDGRUPOUSUARIO AS idGrupoUsuario
              FROM MLMCM MCM
              JOIN MLENDERECO E ON MCM.IDENDERECO = E.IDENDERECO
              JOIN MLMODULE MD ON MD.IDMCM = MCM.IDMCM
              JOIN MLUNIDADELOGICA UL ON UL.IDMODULE = MD.IDMODULE
              JOIN MLGRUPOUSUARIO GRUS ON GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
              WHERE MCM.IP IS NOT NULL AND MCM.STMCM = 0
              ORDER BY MCM.DSMCM`);
    }
    async getComplementosConfigMcm(idMcm) {
        const tipos = await this.dataSource.query(`SELECT
                TC.IDTIPOCOMPLEMENTO AS idTipoComplemento,
                TC.ORDEM AS ordem,
                T.DSCOMPLEMENTO AS dsComplemento,
                M.IDENDERECO AS idEndereco
              FROM MLMCM M
              JOIN MLMCM_MLTIPOCOMPLEMENTO TC ON M.IDMCM = TC.IDMCM
              JOIN MLTIPOCOMPLEMENTO T ON TC.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO
              WHERE M.IDMCM = @0
              ORDER BY TC.ORDEM`, [idMcm]);
        if (!tipos.length)
            return [];
        const idEndereco = tipos[0].idEndereco;
        const padroes = await this.dataSource.query(`SELECT IDTIPOCOMPLEMENTO AS idTipoComplemento, VLCOMPLEMENTO AS vlComplemento
               FROM MLMCM_COMPLEMENTOPADRAO
               WHERE IDENDERECO = @0
               ORDER BY VLCOMPLEMENTO`, [idEndereco]);
        return tipos.map((t) => ({
            idTipoComplemento: t.idTipoComplemento,
            dsComplemento: t.dsComplemento,
            ordem: t.ordem,
            valoresPadrao: padroes
                .filter((p) => p.idTipoComplemento === t.idTipoComplemento)
                .map((p) => p.vlComplemento),
        }));
    }
    async listStatusUsuario() {
        return this.dataSource.query(`SELECT IDSTUSUARIO AS idStUsuario, NOME AS nome FROM MLSTUSUARIO ORDER BY IDSTUSUARIO`);
    }
};
exports.CondoAdminLegacyUserService = CondoAdminLegacyUserService;
CondoAdminLegacyUserService.MIN_PHONE_LENGTH = 10;
CondoAdminLegacyUserService.ORIGEM_FRONT = 3;
CondoAdminLegacyUserService.ACTIVE = 0;
CondoAdminLegacyUserService.TASK_NOTE = 'ews027 condoAdminLegacyUser';
CondoAdminLegacyUserService.DUPLICATE = 'Já existe morador com esse nome e telefone nesta unidade';
exports.CondoAdminLegacyUserService = CondoAdminLegacyUserService = CondoAdminLegacyUserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        condo_admin_user_command_service_1.CondoAdminUserCommandService,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
        app_bff_user_remove_service_1.AppBffUserRemoveService,
        axios_1.HttpService])
], CondoAdminLegacyUserService);
//# sourceMappingURL=condo-admin-legacy-user.service.js.map