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
var AppBffActivationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffActivationService = exports.ActivationNotManagerError = exports.ActivationBlockedError = exports.ActivationExpiredError = exports.ActivationNotFoundError = exports.ActivationMcmWithoutManagerError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const database_con_names_1 = require("../../../constants/database-con-names");
const bus_sms_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/app-bff/bus-sms.service");
const user_identity_service_1 = require("../user/user-identity.service");
const test_support_code_store_1 = require("../../test-support/test-support-code.store");
class ActivationMcmWithoutManagerError extends Error {
}
exports.ActivationMcmWithoutManagerError = ActivationMcmWithoutManagerError;
class ActivationNotFoundError extends Error {
}
exports.ActivationNotFoundError = ActivationNotFoundError;
class ActivationExpiredError extends Error {
}
exports.ActivationExpiredError = ActivationExpiredError;
class ActivationBlockedError extends Error {
}
exports.ActivationBlockedError = ActivationBlockedError;
class ActivationNotManagerError extends Error {
}
exports.ActivationNotManagerError = ActivationNotManagerError;
let AppBffActivationService = AppBffActivationService_1 = class AppBffActivationService {
    constructor(dataSource, sms, userIdentity, testSupportCodes) {
        this.dataSource = dataSource;
        this.sms = sms;
        this.userIdentity = userIdentity;
        this.testSupportCodes = testSupportCodes;
        this.logger = new common_1.Logger(AppBffActivationService_1.name);
    }
    async addToMcm(request) {
        const enrollment = await this.readEnrollment(request.idMcm);
        const idDaConta = await this.userIdentity.accountOwnerOf(request.phone);
        const identidade = await this.userIdentity.ensureByPhone({
            phone: request.phone,
            guid: request.guid,
            ...(idDaConta && { idUsuario: idDaConta }),
        });
        const jaVinculado = await this.isLinked(identidade.idUsuario, enrollment.idGrupoUsuario);
        await this.linkGroup(identidade.idUsuario, enrollment);
        const idEndereco = await this.ensureAddress(identidade.idUsuario, request.idMcm, enrollment);
        await this.ensureComplements(idEndereco, request.idMcm);
        this.logger.log(`Morador ${identidade.idUsuario} ${jaVinculado ? 'ja estava' : 'entrou'} no modulocker ${request.idMcm}`);
        return { idUsuario: identidade.idUsuario, guid: identidade.guid, alreadyLinked: jaVinculado };
    }
    async isLinked(idUsuario, idGrupoUsuario) {
        const rows = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, idGrupoUsuario]);
        return !!rows?.length;
    }
    async start(request) {
        const enrollment = await this.readEnrollment(request.idMcm);
        const code = AppBffActivationService_1.newCode();
        const idUsuario = await this.upsertUser(request.phone, request.idMcm, code);
        await this.linkGroup(idUsuario, enrollment);
        const idEndereco = await this.ensureAddress(idUsuario, request.idMcm, enrollment);
        await this.ensureComplements(idEndereco, request.idMcm);
        await this.sendCode(request.phone, code);
        return { queued: true };
    }
    async resend(request) {
        const phone = String(request?.phone ?? '');
        if (!phone)
            throw new ActivationNotFoundError('Telefone nao informado');
        const isPhoneChange = Boolean(request?.idUsuario);
        let idUsuario;
        if (isPhoneChange) {
            idUsuario = Number(request.idUsuario);
        }
        else if (request?.manager) {
            idUsuario = await this.managerByPhone(phone);
        }
        else {
            idUsuario = await this.residentByPhone(phone);
            await this.assertActive(idUsuario);
        }
        const code = AppBffActivationService_1.newCode();
        await this.writeToken(idUsuario, phone, code, !isPhoneChange);
        await this.sendCode(phone, code);
        this.logger.log(`Codigo de ativacao reenviado para o usuario ${idUsuario}`);
        return { queued: true };
    }
    async residentByPhone(phone) {
        const idDaConta = await this.userIdentity.accountOwnerOf(phone);
        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0 AND NMUSUARIO IS NOT NULL
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, idDaConta]);
        if (!rows?.length)
            throw new ActivationNotFoundError('Telefone nao cadastrado');
        return Number(rows[0].IDUSUARIO);
    }
    async managerByPhone(phone) {
        const rows = await this.dataSource.query(`
            SELECT U.TELEFONE, U.IDUSUARIO, ISNULL(GRUS.FLUSERADM, 0) FLUSERADM,
                   ISNULL(GRUS.FLMANAGEMENTAPP, 0) FLMANAGEMENTAPP,
                   ISNULL(U.STUSUARIO, 0) STUSUARIO, ISNULL(GRUS.STUSUARIO, 0) GRUS_STUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUSUARIO = U.IDUSUARIO )
            WHERE U.TELEFONE = @0 AND U.NMUSUARIO IS NOT NULL
            GROUP BY U.TELEFONE, U.IDUSUARIO, ISNULL(GRUS.FLUSERADM, 0), ISNULL(GRUS.FLMANAGEMENTAPP, 0),
                     ISNULL(U.STUSUARIO, 0), ISNULL(GRUS.STUSUARIO, 0)
            ORDER BY ISNULL(U.STUSUARIO, 0) ASC, ISNULL(GRUS.FLUSERADM, 0) DESC,
                     ISNULL(GRUS.STUSUARIO, 0) ASC, U.IDUSUARIO DESC
        `, [phone]);
        if (!rows?.length)
            throw new ActivationNotFoundError('Telefone nao cadastrado');
        const active = rows.find((row) => Number(row.STUSUARIO) === 0 && Number(row.GRUS_STUSUARIO) === 0);
        const current = active ?? rows[rows.length - 1];
        if (Number(current.FLMANAGEMENTAPP) !== 1)
            throw new ActivationNotManagerError('App do Gestor nao foi habilitado');
        if (!active)
            throw new ActivationBlockedError('Usuario inativo');
        return Number(active.IDUSUARIO);
    }
    async assertActive(idUsuario) {
        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO
            WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) NOT IN (2, 3, 5)
        `, [idUsuario]);
        if (!rows?.length)
            throw new ActivationBlockedError('Usuario inativo');
    }
    async writeToken(idUsuario, phone, code, keepEmergencyCode) {
        const tokenHash = (0, crypto_1.createHash)('sha256').update(`${phone}${code}`).digest('hex');
        const emergency = keepEmergencyCode ? ', TOKENEMERGENCIAL = @3' : '';
        const parameters = [tokenHash, idUsuario, 2];
        if (keepEmergencyCode)
            parameters.push(code);
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDREST = @2${emergency}
            WHERE IDUSUARIO = @1
        `, parameters);
    }
    static newCode() {
        let code = '';
        for (let index = 0; index < 6; index += 1)
            code += (0, crypto_1.randomInt)(9);
        return code;
    }
    async readEnrollment(idMcm) {
        const rows = await this.dataSource.query(`
            SELECT DISTINCT U.IDUSUARIO, GRUS.IDGRUPOUSUARIO, E.IDCIDADE, E.LOGRADOURO, E.NUMERO,
                   E.BAIRRO, E.CEP, MC.APROVACAOAUTOMATICA
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MC ON ( MD.IDMCM = MC.IDMCM )
            WHERE U.STUSUARIO <> 2 AND GU.FLUSERADM = 1 AND MD.IDMCM = @0 AND MD.IDMCM = UE.IDMCM
            ORDER BY U.IDUSUARIO
        `, [idMcm]);
        if (!rows?.length)
            throw new ActivationMcmWithoutManagerError('Nenhum usuario administrador encontrado para o modulocker');
        const row = rows[0];
        return {
            idGrupoUsuario: Number(row.IDGRUPOUSUARIO),
            idCidade: Number(row.IDCIDADE),
            logradouro: row.LOGRADOURO ?? '',
            numero: row.NUMERO ?? '',
            bairro: row.BAIRRO ?? '',
            cep: row.CEP ?? '',
            automaticApprove: Number(row.APROVACAOAUTOMATICA ?? 0) === 1,
        };
    }
    async upsertUser(phone, idMcm, code) {
        const tokenHash = (0, crypto_1.createHash)('sha256').update(`${phone}${code}`).digest('hex');
        const idDaConta = await this.userIdentity.accountOwnerOf(phone);
        const existing = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, idDaConta]);
        if (existing?.length) {
            const idUsuario = Number(existing[0].IDUSUARIO);
            await this.dataSource.query(`
                UPDATE MLUSUARIO
                SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDPARENTMCM = @1,
                    TOKENEMERGENCIAL = @2, IDREST = 2
                WHERE IDUSUARIO = @3
            `, [tokenHash, idMcm, code, idUsuario]);
            return idUsuario;
        }
        const inserted = await this.dataSource.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, IDREST )
            VALUES ( @0, @1, GETUTCDATE(), @2, @3, 2 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [phone, tokenHash, idMcm, code]);
        const idUsuario = Number(inserted?.[0]?.ID);
        if (!idUsuario)
            throw new Error('Erro na gravacao do usuario');
        return idUsuario;
    }
    async linkGroup(idUsuario, enrollment) {
        const status = enrollment.automaticApprove
            ? AppBffActivationService_1.STATUS_ACTIVE
            : AppBffActivationService_1.STATUS_WAITING;
        const existing = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, enrollment.idGrupoUsuario]);
        if (!existing?.length) {
            await this.dataSource.query(`
                INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, STUSUARIO )
                VALUES ( @0, @1, @2 )
            `, [enrollment.idGrupoUsuario, idUsuario, status]);
            return;
        }
        const where = enrollment.automaticApprove
            ? 'WHERE IDGRUPOUSUARIO = @1 AND IDUSUARIO = @2'
            : 'WHERE IDGRUPOUSUARIO = @1 AND IDUSUARIO = @2 AND STUSUARIO <> 0';
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @0, IDREST = 2
            ${where}
        `, [status, enrollment.idGrupoUsuario, idUsuario]);
    }
    async ensureAddress(idUsuario, idMcm, enrollment) {
        const existing = await this.dataSource.query(`
            SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0 AND IDMCM = @1
        `, [idUsuario, idMcm]);
        if (existing?.length)
            return Number(existing[0].IDENDERECO);
        const inserted = await this.dataSource.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [
            enrollment.logradouro,
            enrollment.numero,
            enrollment.bairro,
            enrollment.cep,
            enrollment.idCidade,
        ]);
        const idEndereco = Number(inserted?.[0]?.ID);
        if (!idEndereco)
            throw new Error('Erro na gravacao do endereco');
        await this.dataSource.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);
        return idEndereco;
    }
    async ensureComplements(idEndereco, idMcm) {
        const kinds = await this.dataSource.query(`
            SELECT DISTINCT MC.IDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLMCM_MLTIPOCOMPLEMENTO MC
                JOIN MLTIPOCOMPLEMENTO MT ON ( MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT ON ( MCMT.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
            WHERE MCMT.IDMCM = @0
            ORDER BY MCMT.ORDEM
        `, [idMcm]);
        for (const kind of kinds ?? []) {
            const already = await this.dataSource.query(`
                SELECT IDCOMPLEMENTO FROM MLCOMPLEMENTO
                WHERE IDENDERECO = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [idEndereco, Number(kind.IDTIPOCOMPLEMENTO)]);
            if (already?.length)
                continue;
            await this.dataSource.query(`
                INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
                VALUES ( @0, @1, 2 )
            `, [idEndereco, Number(kind.IDTIPOCOMPLEMENTO)]);
        }
    }
    async sendCode(phone, code) {
        await this.sms.sendActivationToken({ phone, token: code });
        await this.testSupportCodes.record(phone, code);
    }
    async check(tokenHash) {
        const rows = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.DTTOKEN, P.VALOR
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GU WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCMPARAMETER P WITH(NOLOCK) ON ( MD.IDMCM = P.IDMCM )
            WHERE U.ADDTOKEN = @0 AND P.CHAVE = @1
        `, [tokenHash, AppBffActivationService_1.VALIDITY_PARAMETER]);
        if (!rows?.length)
            throw new ActivationNotFoundError('Codigo desconhecido');
        const row = rows[0];
        const validityMinutes = Number(row.VALOR);
        const issuedAt = new Date(row.DTTOKEN);
        const elapsedMinutes = (Date.now() - issuedAt.getTime()) / 60_000;
        if (elapsedMinutes > validityMinutes)
            throw new ActivationExpiredError('Codigo de ativacao vencido');
        return Number(row.IDUSUARIO);
    }
};
exports.AppBffActivationService = AppBffActivationService;
AppBffActivationService.VALIDITY_PARAMETER = 'VALIDITY ADD USER TOKEN';
AppBffActivationService.STATUS_ACTIVE = 0;
AppBffActivationService.STATUS_WAITING = 4;
exports.AppBffActivationService = AppBffActivationService = AppBffActivationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        bus_sms_service_1.BusSmsService,
        user_identity_service_1.UserIdentityService,
        test_support_code_store_1.TestSupportCodeStore])
], AppBffActivationService);
//# sourceMappingURL=app-bff-activation.service.js.map