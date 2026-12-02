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
var AppBffUserSaveService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffUserSaveService = exports.AppUserSaveRefusedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
class AppUserSaveRefusedError extends Error {
}
exports.AppUserSaveRefusedError = AppUserSaveRefusedError;
let AppBffUserSaveService = AppBffUserSaveService_1 = class AppBffUserSaveService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffUserSaveService_1.name);
    }
    async save(request) {
        if ((request?.phone ?? '').length < AppBffUserSaveService_1.MIN_PHONE_LENGTH)
            throw new AppUserSaveRefusedError('Telefone Invalido');
        const guid = await this.readGuid(request.idUsuario);
        const doLegado = await this.mcmListOfThisPlatform(request);
        await this.assertComplementsInStandard(doLegado, request.idUsuario);
        await this.updateUser(request);
        const editados = await this.mcmsWithEditedUnit(doLegado, request.idUsuario);
        await this.saveComplements(doLegado, request.idUsuario);
        await this.backToApproval(editados, request.idUsuario);
        await this.notifyModulocker(request.idUsuario);
        return { guid };
    }
    async notifyModulocker(idUsuario) {
        try {
            await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 )
            `, [
                AppBffUserSaveService_1.TASK_NOTIFY_USER,
                AppBffUserSaveService_1.TASK_PENDING,
                idUsuario,
                AppBffUserSaveService_1.TASK_NOTE,
            ]);
        }
        catch (error) {
            this.logger.error(`Morador ${idUsuario} gravado, mas o aviso ao modulocker nao foi enfileirado`
                + ` -> ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`);
        }
    }
    async mcmListOfThisPlatform(request) {
        const daqui = [];
        for (const mcm of request.mcmList ?? []) {
            const rows = await this.dataSource.query(`SELECT IDMCM FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0`, [mcm.idMcm]);
            if (rows?.length)
                daqui.push(mcm);
            else
                this.logger.debug(`Modulocker ${mcm.idMcm} nao e do legado, complementos ignorados`);
        }
        return daqui;
    }
    async readGuid(idUsuario) {
        const rows = await this.dataSource.query(`SELECT GUID FROM MLUSUARIO WHERE IDUSUARIO = @0`, [idUsuario]);
        if (!rows?.length)
            throw new AppUserSaveRefusedError('Usuario nao localizado.');
        return rows[0].GUID ?? '';
    }
    async assertComplementsInStandard(mcmList, idUsuario) {
        for (const mcm of mcmList ?? []) {
            if (!mcm.complements?.length)
                continue;
            const standard = await this.dataSource.query(`
                SELECT DISTINCT MP.IDTIPOCOMPLEMENTO, MP.VLCOMPLEMENTO, MP.SOMENTENUMERO
                FROM MLMCM_COMPLEMENTOPADRAO MP WITH(NOLOCK)
                    JOIN MLMCM M WITH(NOLOCK) ON MP.IDENDERECO = M.IDENDERECO
                    JOIN MLMODULE MD ON ( M.IDMCM = MD.IDMCM )
                    JOIN MLUNIDADELOGICA UL ON ( MD.IDMODULE = UL.IDMODULE )
                    JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                    JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDGRUPOUSUARIO = GRUS.IDGRUPOUSUARIO )
                WHERE M.IDMCM = @0 AND GU.IDUSUARIO = @1
                    AND ISNULL(GU.STUSUARIO, 0) <> 2
            `, [mcm.idMcm, idUsuario]);
            if (!standard?.length)
                continue;
            for (const complement of mcm.complements) {
                if (!AppBffUserSaveService_1.inStandard(complement, standard))
                    throw new AppUserSaveRefusedError('Complemento fora do padrao definido.');
            }
        }
    }
    static inStandard(complement, standard) {
        const ofKind = standard
            .filter((row) => Number(row.IDTIPOCOMPLEMENTO) === complement.idTipoComplemento);
        if (!ofKind.length)
            return true;
        const value = complement.value ?? '';
        if (ofKind.some((row) => Number(row.SOMENTENUMERO ?? 0) === 1)) {
            if (!/^[+-]?\d+$/.test(value) || Number(value) === 0)
                complement.value = '0';
            return true;
        }
        if (ofKind.some((row) => (row.VLCOMPLEMENTO ?? '') === value))
            return true;
        return value === '' || ofKind.some((row) => (row.VLCOMPLEMENTO ?? '') === '');
    }
    async updateUser(request) {
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET NMUSUARIO = @0, TELEFONE = @1, OBS = @2, SYSTEMOP = @3, VERSIONOP = @4,
                FLCADEIRANTE = @5, FLRECEIVEINCOMMONBOXES = @6, TOKEN = @7,
                IDSTAPP = CASE WHEN IDSTAPP = 3 THEN 3 ELSE 2 END, IDUSUARIOREST = @8, IDREST = 2
            WHERE IDUSUARIO = @8
        `, [
            request.name ?? '',
            request.phone,
            request.notes ?? '',
            request.appOS ?? '',
            request.appVersion ?? '',
            request.isHandicap ? 1 : 0,
            request.receiveInCommonBoxes ? 1 : 0,
            request.firebaseToken ?? '',
            request.idUsuario,
        ]);
    }
    async mcmsWithEditedUnit(mcmList, idUsuario) {
        const editados = [];
        for (const mcm of mcmList ?? []) {
            const existentes = (mcm.complements ?? []).filter((c) => c.idComplemento > 0);
            if (!existentes.length)
                continue;
            const gravados = await this.dataSource.query(`
                SELECT C.IDCOMPLEMENTO, C.VLCOMPLEMENTO
                FROM MLCOMPLEMENTO C WITH(NOLOCK)
                    JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDENDERECO = C.IDENDERECO )
                WHERE UE.IDUSUARIO = @0 AND UE.IDMCM = @1
            `, [idUsuario, mcm.idMcm]) ?? [];
            const trocou = existentes.some((complement) => {
                const antes = (gravados
                    .find((row) => Number(row.IDCOMPLEMENTO) === complement.idComplemento)
                    ?.VLCOMPLEMENTO ?? '').trim();
                return antes !== '' && antes !== (complement.value ?? '').trim();
            });
            if (trocou)
                editados.push(mcm.idMcm);
        }
        return editados;
    }
    async backToApproval(idMcms, idUsuario) {
        for (const idMcm of idMcms) {
            const rows = await this.dataSource.query(`
                SELECT ISNULL(APROVACAOAUTOMATICA, 0) AS APROVACAOAUTOMATICA
                FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0
            `, [idMcm]);
            if (Number(rows?.[0]?.APROVACAOAUTOMATICA ?? 0) === 1)
                continue;
            await this.dataSource.query(`
                UPDATE GU SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @1, GU.IDREST = 2
                FROM MLGRUPOUSUARIO_MLUSUARIO GU
                    JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                    JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                    JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE )
                WHERE MD.IDMCM = @0 AND GU.IDUSUARIO = @1
                    AND ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 0
            `, [idMcm, idUsuario, AppBffUserSaveService_1.LINK_WAITING]);
        }
    }
    async saveComplements(mcmList, idUsuario) {
        for (const mcm of mcmList ?? []) {
            for (const complement of mcm.complements ?? []) {
                if (complement.idComplemento > 0) {
                    await this.dataSource.query(`
                        UPDATE MLCOMPLEMENTO
                        SET VLCOMPLEMENTO = @0, IDUSUARIOREST = @1, IDREST = 2
                        WHERE IDCOMPLEMENTO = @2
                    `, [complement.value, idUsuario, complement.idComplemento]);
                    continue;
                }
                await this.dataSource.query(`
                    INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, IDUSUARIOREST, IDREST )
                    VALUES ( @0, @1, @2, @3, 2 )
                `, [
                    complement.idEndereco,
                    complement.idTipoComplemento,
                    complement.value,
                    idUsuario,
                ]);
            }
        }
    }
};
exports.AppBffUserSaveService = AppBffUserSaveService;
AppBffUserSaveService.MIN_PHONE_LENGTH = 10;
AppBffUserSaveService.TASK_NOTIFY_USER = 1;
AppBffUserSaveService.LINK_WAITING = 4;
AppBffUserSaveService.TASK_PENDING = 0;
AppBffUserSaveService.TASK_NOTE = 'ews027 appUserSave';
exports.AppBffUserSaveService = AppBffUserSaveService = AppBffUserSaveService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffUserSaveService);
//# sourceMappingURL=app-bff-user-save.service.js.map