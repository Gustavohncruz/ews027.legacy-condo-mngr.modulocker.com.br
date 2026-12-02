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
var CondoAdminUserCommandService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminUserCommandService = exports.CondoAdminUserRefusedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_user_remove_service_1 = require("../app-bff/app-bff-user-remove.service");
const condo_admin_user_query_service_1 = require("./condo-admin-user-query.service");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
const user_identity_service_1 = require("../user/user-identity.service");
class CondoAdminUserRefusedError extends Error {
}
exports.CondoAdminUserRefusedError = CondoAdminUserRefusedError;
let CondoAdminUserCommandService = CondoAdminUserCommandService_1 = class CondoAdminUserCommandService {
    constructor(dataSource, query, dispatch, remover, userIdentity) {
        this.dataSource = dataSource;
        this.query = query;
        this.dispatch = dispatch;
        this.remover = remover;
        this.userIdentity = userIdentity;
        this.logger = new common_1.Logger(CondoAdminUserCommandService_1.name);
    }
    async invite(invite, scopedCondoIds) {
        const phone = String(invite?.phone ?? '').replace(/\D/g, '');
        if (phone.length < CondoAdminUserCommandService_1.MIN_PHONE_LENGTH)
            throw new CondoAdminUserRefusedError('Telefone inválido');
        const mcms = await this.resolveModulockers(invite?.modulockerIds ?? [], scopedCondoIds);
        const manager = await this.readManager(mcms[0].idMcm);
        const code = Array.from({ length: 6 }, () => (0, crypto_1.randomInt)(9)).join('');
        const tokenHash = (0, crypto_1.createHash)('sha256').update(`${phone}${code}`).digest('hex');
        const idDaConta = await this.userIdentity.accountOwnerOf(phone);
        const idUsuario = await this.dataSource.transaction(async (tx) => {
            const [existing] = await tx.query(`
                SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
                WHERE TELEFONE = @0
                ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC, ISNULL(STUSUARIO, 0) ASC
            `, [phone, idDaConta]) ?? [];
            const id = existing
                ? await this.reinvite(tx, Number(existing.IDUSUARIO), tokenHash, code, mcms, manager)
                : await this.createUser(tx, phone, tokenHash, code, mcms[0].idMcm);
            for (const mcm of mcms)
                await this.enroll(tx, id, mcm.idMcm);
            await this.dispatch.enqueue(tx, 'users', { idUsuario: id }, CondoAdminUserCommandService_1.TASK_NOTE);
            return id;
        });
        const [row] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) uuid FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0
        `, [idUsuario]);
        this.logger.log(`Morador ${idUsuario} convidado para ${mcms.length} modulocker(s)`);
        return { id: row.uuid };
    }
    async update(uuid, changes, scopedCondoIds) {
        const user = await this.query.findByUuid(uuid, scopedCondoIds);
        const idMcms = user.links.map((link) => link.idMcm);
        const columns = [];
        if (changes.name !== undefined)
            columns.push(['NMUSUARIO', String(changes.name).toUpperCase()]);
        if (changes.cpf !== undefined)
            columns.push(['CPF', String(changes.cpf).replace(/\D/g, '')]);
        if (changes.email !== undefined)
            columns.push(['EMAIL', changes.email]);
        if (changes.nickname !== undefined)
            columns.push(['NICKNAME', changes.nickname]);
        if (changes.notes !== undefined)
            columns.push(['OBS', changes.notes]);
        if (changes.isHandicap !== undefined)
            columns.push(['FLCADEIRANTE', changes.isHandicap ? 1 : 0]);
        if (changes.receiveInCommonBoxes !== undefined)
            columns.push(['FLRECEIVEINCOMMONBOXES', changes.receiveInCommonBoxes ? 1 : 0]);
        await this.dataSource.transaction(async (tx) => {
            if (columns.length) {
                const set = columns.map(([column], index) => `${column} = @${index}`).join(', ');
                await tx.query(`
                    UPDATE MLUSUARIO SET ${set}, IDREST = @${columns.length}
                    WHERE IDUSUARIO = @${columns.length + 1}
                `, [...columns.map(([, value]) => value), CondoAdminUserCommandService_1.ORIGEM_FRONT, user.idUsuario]);
            }
            for (const complement of changes.complements ?? []) {
                const [{ updated }] = await tx.query(`
                    DECLARE @updated TABLE ( IDCOMPLEMENTO INT );
                    UPDATE C SET C.VLCOMPLEMENTO = @0, C.IDREST = @1
                    OUTPUT INSERTED.IDCOMPLEMENTO INTO @updated
                    FROM MLCOMPLEMENTO C
                        JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDENDERECO = C.IDENDERECO )
                    WHERE C.UUIDCOMPLEMENTO = TRY_CONVERT(UNIQUEIDENTIFIER, @2)
                        AND UE.IDUSUARIO = @3 AND UE.IDMCM IN ( ${idMcms.join(', ')} );
                    SELECT COUNT(*) updated FROM @updated;
                `, [
                    String(complement.value ?? ''),
                    CondoAdminUserCommandService_1.ORIGEM_FRONT,
                    String(complement.id ?? ''),
                    user.idUsuario,
                ]);
                if (!Number(updated))
                    throw new CondoAdminUserRefusedError(`Complemento ${complement.id} não pertence ao usuário`);
            }
            await this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminUserCommandService_1.TASK_NOTE);
        });
    }
    async remove(uuid, modulockerId, scopedCondoIds) {
        const user = await this.query.findByUuid(uuid, scopedCondoIds);
        const links = modulockerId
            ? user.links.filter((link) => link.uuidMcm === String(modulockerId).toLowerCase())
            : user.links;
        if (!links.length)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Usuário não localizado');
        await this.remover.remove({
            userId: String(user.idUsuario),
            mcmIds: links.map((link) => link.idMcm),
        });
    }
    async send(uuid, scopedCondoIds) {
        const user = await this.query.findByUuid(uuid, scopedCondoIds);
        await this.dataSource.transaction((tx) => this.dispatch.enqueue(tx, 'users', { idUsuario: user.idUsuario }, CondoAdminUserCommandService_1.TASK_NOTE));
    }
    async resolveModulockers(modulockerIds, scopedCondoIds) {
        const ids = [...new Set(modulockerIds.map((id) => String(id).toLowerCase()))];
        if (!ids.length)
            throw new CondoAdminUserRefusedError('Modulocker não informado');
        if (scopedCondoIds?.length === 0)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Modulocker não localizado');
        const params = [...ids];
        const inIds = ids.map((_, index) => `@${index}`).join(', ');
        let scope = '1 = 1';
        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }
        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) IN ( ${inIds} ) AND ${scope}
        `, params);
        if ((rows?.length ?? 0) !== ids.length)
            throw new condo_admin_user_query_service_1.CondoAdminUserNotFoundError('Modulocker não localizado');
        return ids.map((id) => ({ idMcm: Number(rows.find((row) => row.uuidMcm === id).IDMCM) }));
    }
    async readManager(idMcm) {
        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.APROVACAOAUTOMATICA
            FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
            WHERE GU.FLUSERADM = 1 AND ISNULL(GU.STUSUARIO, 0) IN (0, 3) AND MD.IDMCM = @0
        `, [idMcm]) ?? [];
        if (!row)
            throw new CondoAdminUserRefusedError('Não foi localizado nenhum usuário ADM');
        return { automaticApprove: Number(row.APROVACAOAUTOMATICA ?? 0) === 1 };
    }
    async createUser(tx, phone, tokenHash, code, idMcm) {
        const [inserted] = await tx.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, IDREST )
            VALUES ( @0, @1, GETUTCDATE(), @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [phone, tokenHash, idMcm, code, CondoAdminUserCommandService_1.ORIGEM_FRONT]) ?? [];
        const idUsuario = Number(inserted?.ID);
        if (!idUsuario)
            throw new Error('Erro na gravação do usuário');
        return idUsuario;
    }
    async reinvite(tx, idUsuario, tokenHash, code, mcms, manager) {
        await tx.query(`
            UPDATE MLUSUARIO
            SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDPARENTMCM = @1, TOKENEMERGENCIAL = @2,
                IDSTAPP = 1, IDREST = @3
            WHERE IDUSUARIO = @4
        `, [tokenHash, mcms[0].idMcm, code, CondoAdminUserCommandService_1.ORIGEM_FRONT, idUsuario]);
        await tx.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDREST = @2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND MD.IDMCM IN ( ${mcms.map((mcm) => mcm.idMcm).join(', ')} )
        `, [
            idUsuario,
            manager.automaticApprove
                ? CondoAdminUserCommandService_1.STATUS_ACTIVE
                : CondoAdminUserCommandService_1.STATUS_WAITING,
            CondoAdminUserCommandService_1.ORIGEM_FRONT,
        ]);
        return idUsuario;
    }
    async enroll(tx, idUsuario, idMcm) {
        const linked = await tx.query(`
            SELECT GU.IDGRUPOUSUARIO
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE GU.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm]);
        if (!linked?.length) {
            const [group] = await tx.query(`
                SELECT TOP 1 GU.IDGRUPOUSUARIO
                FROM MLGRUPOUSUARIO_MLUSUARIO GU
                    JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @0
                ORDER BY ISNULL(GU.FLUSERADM, 0) DESC
            `, [idMcm]) ?? [];
            if (!group)
                throw new CondoAdminUserRefusedError(`Modulocker ${idMcm} sem grupo de usuários`);
            await tx.query(`
                INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, IDREST )
                VALUES ( @0, @1, @2 )
            `, [Number(group.IDGRUPOUSUARIO), idUsuario, CondoAdminUserCommandService_1.ORIGEM_FRONT]);
        }
        const hasAddress = await tx.query(`
            SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0 AND IDMCM = @1
        `, [idUsuario, idMcm]);
        if (hasAddress?.length)
            return;
        const [address] = await tx.query(`
            SELECT E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLMCM M
                JOIN MLENDERECO E ON ( E.IDENDERECO = M.IDENDERECO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];
        if (!address)
            throw new CondoAdminUserRefusedError(`Modulocker ${idMcm} sem endereço de instalação`);
        const [inserted] = await tx.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [address.LOGRADOURO, address.NUMERO, address.BAIRRO, address.CEP, address.IDCIDADE]) ?? [];
        const idEndereco = Number(inserted?.ID);
        if (!idEndereco)
            throw new Error('Erro na gravação do endereço');
        await tx.query(`
            INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
            SELECT DISTINCT @0, MC.IDTIPOCOMPLEMENTO, @2
            FROM MLMCM_MLTIPOCOMPLEMENTO MC
            WHERE MC.IDMCM = @1
        `, [idEndereco, idMcm, CondoAdminUserCommandService_1.ORIGEM_FRONT]);
        await tx.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);
    }
};
exports.CondoAdminUserCommandService = CondoAdminUserCommandService;
CondoAdminUserCommandService.MIN_PHONE_LENGTH = 10;
CondoAdminUserCommandService.ORIGEM_FRONT = 3;
CondoAdminUserCommandService.STATUS_ACTIVE = 0;
CondoAdminUserCommandService.STATUS_WAITING = 4;
CondoAdminUserCommandService.TASK_NOTE = 'ews027 condoAdminUser';
exports.CondoAdminUserCommandService = CondoAdminUserCommandService = CondoAdminUserCommandService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        condo_admin_user_query_service_1.CondoAdminUserQueryService,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
        app_bff_user_remove_service_1.AppBffUserRemoveService,
        user_identity_service_1.UserIdentityService])
], CondoAdminUserCommandService);
//# sourceMappingURL=condo-admin-user-command.service.js.map