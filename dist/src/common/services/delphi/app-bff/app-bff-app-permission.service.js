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
var AppBffAppPermissionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffAppPermissionService = exports.AppPermissionInactiveError = exports.AppPermissionPhoneError = exports.AppPermissionInstallError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
const user_identity_service_1 = require("../user/user-identity.service");
class AppPermissionInstallError extends Error {
}
exports.AppPermissionInstallError = AppPermissionInstallError;
class AppPermissionPhoneError extends Error {
}
exports.AppPermissionPhoneError = AppPermissionPhoneError;
class AppPermissionInactiveError extends Error {
}
exports.AppPermissionInactiveError = AppPermissionInactiveError;
let AppBffAppPermissionService = AppBffAppPermissionService_1 = class AppBffAppPermissionService {
    constructor(dataSource, userIdentity) {
        this.dataSource = dataSource;
        this.userIdentity = userIdentity;
        this.logger = new common_1.Logger(AppBffAppPermissionService_1.name);
    }
    async grant(request) {
        const telefone = String(request?.phone ?? '').trim();
        const instalacao = String(request?.installRef ?? '').trim();
        if (!instalacao)
            throw new AppPermissionInstallError('Condominio nao informado.');
        if (!telefone)
            throw new AppPermissionPhoneError('Telefone nao informado');
        const mcms = AppBffAppPermissionService_1.activeMcms(await this.mcmsOf(instalacao));
        const { idUsuario, uuidUsuario } = await this.ensureUser(telefone, String(request?.name ?? ''), mcms[0].idMcm);
        await this.dataSource.query(`UPDATE MLUSUARIO SET STUSUARIO = @1
             WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) <> @1`, [idUsuario, AppBffAppPermissionService_1.ATIVO]);
        const flUserAdm = request?.isManager ? 1 : 0;
        for (const mcm of mcms) {
            const idGrupo = await this.groupOf(idUsuario, mcm);
            if (!(await this.linkGroup(idUsuario, idGrupo, flUserAdm))) {
                await this.createAddress(idUsuario, mcm.idMcm);
            }
            await this.managerWindow(idUsuario, idGrupo, flUserAdm);
        }
        this.logger.log(`Permissao de app concedida a ${idUsuario} em ${mcms.length} modulocker(s)`
            + `${flUserAdm ? ' como gestor' : ''}`);
        return { idUsuario, uuidUsuario };
    }
    async revoke(request) {
        const telefone = String(request?.phone ?? '').trim();
        const instalacao = String(request?.installRef ?? '').trim();
        if (!instalacao)
            throw new AppPermissionInstallError('Condominio nao informado.');
        if (!telefone)
            throw new AppPermissionPhoneError('Telefone nao informado');
        const idDaConta = await this.userIdentity.accountOwnerOf(telefone);
        const [morador] = await this.dataSource.query(`SELECT TOP 1 IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE TELEFONE = @0
             ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC`, [telefone, idDaConta]) ?? [];
        if (!morador)
            throw new AppPermissionPhoneError('Telefone nao encontrado');
        const grupos = await this.groupsOf(instalacao);
        const idUsuario = Number(morador.IDUSUARIO);
        let alcancados = 0;
        for (const idGrupo of grupos) {
            const resultado = await this.dataSource.query(`
                UPDATE MLGRUPOUSUARIO_MLUSUARIO SET STUSUARIO = @2, IDREST = @3, FLMANAGEMENTAPP = 0
                WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
            `, [
                idUsuario,
                idGrupo,
                AppBffAppPermissionService_1.SUSPENSO,
                AppBffAppPermissionService_1.ORIGEM_ADMIN,
            ]);
            alcancados += Array.isArray(resultado) ? 0 : 1;
        }
        this.logger.log(`Permissao de app retirada de ${idUsuario} em ${grupos.length} grupo(s)`);
        return { alcancados: grupos.length };
    }
    async groupsOf(uuidInstall) {
        if (!AppBffAppPermissionService_1.FORMATO_UUID.test(uuidInstall)) {
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        }
        const linhas = await this.dataSource.query(`
            SELECT DISTINCT GRUS.IDGRUPOUSUARIO
            FROM MLINSTALL I WITH(NOLOCK)
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDINSTALL = I.IDINSTALL )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMCM = MC.IDMCM )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
            WHERE I.UUIDINSTALL = @0
        `, [uuidInstall]);
        const grupos = (linhas ?? [])
            .map((linha) => Number(linha.IDGRUPOUSUARIO))
            .filter((id) => !!id);
        if (!grupos.length)
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        return grupos;
    }
    async mcmsOf(uuidInstall) {
        if (!AppBffAppPermissionService_1.FORMATO_UUID.test(uuidInstall)) {
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        }
        const linhas = await this.dataSource.query(`
            SELECT DISTINCT MC.IDMCM, ISNULL(MC.STMCM, 0) STMCM, GRUS.IDGRUPOUSUARIO
            FROM MLINSTALL I WITH(NOLOCK)
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDINSTALL = I.IDINSTALL )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMCM = MC.IDMCM )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
            WHERE I.UUIDINSTALL = @0
            ORDER BY MC.IDMCM, GRUS.IDGRUPOUSUARIO
        `, [uuidInstall]);
        const mcms = [];
        for (const linha of linhas ?? []) {
            const idMcm = Number(linha.IDMCM);
            const idGrupo = Number(linha.IDGRUPOUSUARIO);
            if (!idMcm || !idGrupo)
                continue;
            let mcm = mcms.find((m) => m.idMcm === idMcm);
            if (!mcm) {
                mcm = { idMcm, stMcm: Number(linha.STMCM ?? 0), grupos: [] };
                mcms.push(mcm);
            }
            mcm.grupos.push(idGrupo);
        }
        if (!mcms.length)
            throw new AppPermissionInstallError('Modulocker nao encontrado');
        return mcms;
    }
    static activeMcms(mcms) {
        const primeiroAtivo = mcms.findIndex((mcm) => mcm.stMcm === 0);
        if (primeiroAtivo < 0)
            throw new AppPermissionInactiveError('Condominio Desativado');
        return mcms.slice(primeiroAtivo);
    }
    async groupOf(idUsuario, mcm) {
        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 GRUS.IDGRUPOUSUARIO
            FROM MLMODULE MD WITH(NOLOCK)
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO )
                LEFT JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO AND U.IDUSUARIO = @1 )
            WHERE MD.IDMCM = @0
            ORDER BY U.IDUSUARIO DESC, GRUS.IDGRUPOUSUARIO
        `, [mcm.idMcm, idUsuario]) ?? [];
        return Number(linha?.IDGRUPOUSUARIO) || mcm.grupos[0];
    }
    async createAddress(idUsuario, idMcm) {
        const [origem] = await this.dataSource.query(`
            SELECT E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP, E.IDCIDADE
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];
        if (!origem)
            throw new Error(`Endereco do modulocker ${idMcm} nao encontrado`);
        const [inserido] = await this.dataSource.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [origem.LOGRADOURO, origem.NUMERO, origem.BAIRRO, origem.CEP, origem.IDCIDADE]) ?? [];
        const idEndereco = Number(inserido?.ID);
        if (!idEndereco)
            throw new Error('Erro na gravacao do endereco');
        const tipos = await this.dataSource.query(`
            SELECT DISTINCT MC.IDTIPOCOMPLEMENTO, MC.ORDEM
            FROM MLMCM_MLTIPOCOMPLEMENTO MC WITH(NOLOCK)
                JOIN MLTIPOCOMPLEMENTO MT WITH(NOLOCK)
                    ON ( MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
            WHERE MC.IDMCM = @0
            ORDER BY MC.ORDEM
        `, [idMcm]);
        for (const tipo of tipos ?? []) {
            await this.dataSource.query(`
                INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
                VALUES ( @0, @1, @2 )
            `, [idEndereco, Number(tipo.IDTIPOCOMPLEMENTO), AppBffAppPermissionService_1.ORIGEM_ADMIN]);
        }
        await this.dataSource.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);
    }
    async managerWindow(idUsuario, idGrupo, flUserAdm) {
        if (flUserAdm === 1) {
            await this.dataSource.query(`
                IF NOT EXISTS (
                    SELECT TOP 1 IDUSUARIOADMACESSO FROM MLUSUARIOADMACESSO
                    WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
                )
                BEGIN
                    INSERT INTO MLUSUARIOADMACESSO ( IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM )
                    VALUES ( @0, @1, 1, '00:00', '23:59' ), ( @0, @1, 2, '00:00', '23:59' ),
                           ( @0, @1, 3, '00:00', '23:59' ), ( @0, @1, 4, '00:00', '23:59' ),
                           ( @0, @1, 5, '00:00', '23:59' ), ( @0, @1, 6, '00:00', '23:59' ),
                           ( @0, @1, 7, '00:00', '23:59' )
                END
            `, [idUsuario, idGrupo]);
            return;
        }
        await this.dataSource.query(`
            DELETE FROM MLUSUARIOADMACESSO
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, idGrupo]);
    }
    async ensureUser(telefone, nome, idMcm) {
        const idDaConta = await this.userIdentity.accountOwnerOf(telefone);
        const [existente] = await this.dataSource.query(`SELECT TOP 1 IDUSUARIO, UUIDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE TELEFONE = @0
             ORDER BY CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC`, [telefone, idDaConta]) ?? [];
        if (existente) {
            return {
                idUsuario: Number(existente.IDUSUARIO),
                uuidUsuario: String(existente.UUIDUSUARIO ?? ''),
            };
        }
        const codigo = Array.from({ length: 6 }, () => (0, crypto_1.randomInt)(9)).join('');
        const [criado] = await this.dataSource.query(`
            INSERT INTO MLUSUARIO ( NMUSUARIO, TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, GUID, IDREST )
            VALUES ( @1, @0, @2, GETUTCDATE(), @3, @4, @5, @6 );
            SELECT IDUSUARIO AS ID, UUIDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = SCOPE_IDENTITY()
        `, [
            telefone,
            nome.toUpperCase(),
            (0, crypto_1.createHash)('sha256').update(`${telefone}${codigo}`).digest('hex'),
            idMcm,
            codigo,
            (0, crypto_1.randomUUID)().toUpperCase(),
            AppBffAppPermissionService_1.ORIGEM_ADMIN,
        ]) ?? [];
        return { idUsuario: Number(criado?.ID ?? 0), uuidUsuario: String(criado?.UUIDUSUARIO ?? '') };
    }
    async linkGroup(idUsuario, idGrupo, flUserAdm) {
        const [existente] = await this.dataSource.query(`SELECT TOP 1 IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
             WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`, [idUsuario, idGrupo]) ?? [];
        if (existente) {
            await this.dataSource.query(`
                UPDATE MLGRUPOUSUARIO_MLUSUARIO
                SET STUSUARIO = @2, IDREST = @3, FLUSERADM = @4, FLMANAGEMENTAPP = @4
                WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
            `, [
                idUsuario, idGrupo,
                AppBffAppPermissionService_1.ATIVO,
                AppBffAppPermissionService_1.ORIGEM_ADMIN,
                flUserAdm,
            ]);
            return true;
        }
        await this.dataSource.query(`
            INSERT INTO MLGRUPOUSUARIO_MLUSUARIO
                ( IDGRUPOUSUARIO, IDUSUARIO, IDREST, FLUSERADM, FLMANAGEMENTAPP )
            VALUES ( @1, @0, @2, @3, @3 )
        `, [
            idUsuario, idGrupo,
            AppBffAppPermissionService_1.ORIGEM_ADMIN,
            flUserAdm,
        ]);
        return false;
    }
};
exports.AppBffAppPermissionService = AppBffAppPermissionService;
AppBffAppPermissionService.ATIVO = 0;
AppBffAppPermissionService.SUSPENSO = 3;
AppBffAppPermissionService.ORIGEM_ADMIN = 7;
AppBffAppPermissionService.FORMATO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
exports.AppBffAppPermissionService = AppBffAppPermissionService = AppBffAppPermissionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        user_identity_service_1.UserIdentityService])
], AppBffAppPermissionService);
//# sourceMappingURL=app-bff-app-permission.service.js.map