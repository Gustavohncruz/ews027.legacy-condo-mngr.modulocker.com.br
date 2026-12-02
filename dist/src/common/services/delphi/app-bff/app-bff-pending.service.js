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
var AppBffPendingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffPendingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_tracker_1 = require("../condo-admin/modulocker-dispatch-tracker");
const fcm_message_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service");
const user_identity_service_1 = require("../user/user-identity.service");
let AppBffPendingService = AppBffPendingService_1 = class AppBffPendingService {
    constructor(dataSource, fcm, userIdentity) {
        this.dataSource = dataSource;
        this.fcm = fcm;
        this.userIdentity = userIdentity;
        this.logger = new common_1.Logger(AppBffPendingService_1.name);
    }
    async list(idSite) {
        const rows = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, MD.IDMCM, MC.DSMCM,
                   UPPER(TC.DSCOMPLEMENTO) DSCOMPLEMENTO, UPPER(CP.VLCOMPLEMENTO) VLCOMPLEMENTO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( GU.IDUSUARIO = U.IDUSUARIO AND GU.STUSUARIO IN ( @1, @2 ) )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MC WITH(NOLOCK) ON ( MC.IDMCM = MD.IDMCM )
                JOIN MLINSTALL INS WITH(NOLOCK) ON ( INS.IDINSTALL = MC.IDINSTALL )
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
                    ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = MD.IDMCM )
                JOIN MLCOMPLEMENTO CP WITH(NOLOCK) ON ( CP.IDENDERECO = UE.IDENDERECO )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK)
                    ON ( TC.IDTIPOCOMPLEMENTO = CP.IDTIPOCOMPLEMENTO )
            WHERE INS.IDSITE = @0 AND U.NMUSUARIO IS NOT NULL
            ORDER BY U.NMUSUARIO, CP.ORDEM
        `, [
            idSite,
            AppBffPendingService_1.AGUARDANDO,
            AppBffPendingService_1.APP_AGUARDANDO,
        ]);
        const porDestinatario = new Map();
        for (const row of (rows ?? [])) {
            const chave = `${row.IDUSUARIO}:${row.IDMCM}`;
            const degrau = `${String(row.DSCOMPLEMENTO ?? '')} ${String(row.VLCOMPLEMENTO ?? '')}`;
            const ja = porDestinatario.get(chave);
            if (ja) {
                ja.complement = ja.complement !== '' ? `${ja.complement} ${degrau}` : degrau;
                continue;
            }
            porDestinatario.set(chave, {
                userId: String(row.IDUSUARIO ?? ''),
                mcmRef: String(row.IDMCM ?? ''),
                name: String(row.NMUSUARIO ?? ''),
                phone: String(row.TELEFONE ?? ''),
                complement: degrau,
                mcmName: String(row.DSMCM ?? ''),
            });
        }
        return [...porDestinatario.values()];
    }
    async decide(items, approved, decidedBy) {
        let alcancados = 0;
        for (const item of items ?? []) {
            const idUsuario = Number(item.userId);
            const idMcm = Number(item.mcmRef);
            if (!idUsuario || !idMcm)
                continue;
            if (approved)
                await this.approve(idUsuario, idMcm, decidedBy);
            else
                await this.refuse(idUsuario, idMcm, decidedBy);
            alcancados += 1;
        }
        if (alcancados && approved)
            await this.notifyModulocker(items[0].userId);
        this.logger.log(`${approved ? 'Aprovadas' : 'Recusadas'} ${alcancados} autorizacao(oes) pelo sindico`);
        return alcancados;
    }
    async approve(idUsuario, idMcm, decidedBy) {
        await this.dataSource.query(`
            UPDATE GU
            SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @3, GU.IDREST = 2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLUSUARIO U ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm, AppBffPendingService_1.APROVADO, decidedBy]);
        const [usuario] = await this.dataSource.query(`SELECT TOKEN, TELEFONE, IDUSUARIO, IDSTAPP, GUID FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`, [idUsuario]) ?? [];
        await this.avisa(idUsuario, String(usuario?.TOKEN ?? ''), AppBffPendingService_1.APROVADO);
        if (Number(usuario?.IDSTAPP) !== AppBffPendingService_1.APP_AGUARDANDO)
            return;
        const token = String(usuario?.TOKEN ?? '');
        const idStApp = token.length > AppBffPendingService_1.MIN_TOKEN_LENGTH
            ? AppBffPendingService_1.APP_COM_TOKEN
            : AppBffPendingService_1.APP_SEM_TOKEN;
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = @1, GUID = @2, IDUSUARIOREST = @3, IDREST = 2
            WHERE IDUSUARIO = @0
        `, [idUsuario, idStApp, (0, crypto_1.randomUUID)(), decidedBy]);
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = 2
            WHERE STUSUARIO = 3 AND IDUSUARIO = @0
        `, [idUsuario, AppBffPendingService_1.APROVADO, decidedBy]);
    }
    async refuse(idUsuario, idMcm, decidedBy) {
        await this.dataSource.query(`
            UPDATE GU
            SET GU.STUSUARIO = @2, GU.IDUSUARIOREST = @3, GU.IDREST = 2
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLUSUARIO U ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.IDUSUARIO = @0 AND MD.IDMCM = @1
        `, [idUsuario, idMcm, AppBffPendingService_1.RECUSADO, decidedBy]);
        const [usuario] = await this.dataSource.query(`SELECT TOKEN, TELEFONE FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`, [idUsuario]) ?? [];
        await this.avisa(idUsuario, String(usuario?.TOKEN ?? ''), AppBffPendingService_1.RECUSADO);
        const [vinculos] = await this.dataSource.query(`
            SELECT COUNT(*) AS RESTANTES
            FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND STUSUARIO <> @1
        `, [idUsuario, AppBffPendingService_1.RECUSADO]) ?? [];
        if (Number(vinculos?.RESTANTES) > 0)
            return;
        if (await this.userIdentity.accountOwnerOf(String(usuario?.TELEFONE ?? '')) === idUsuario)
            return;
        await this.dataSource.query(`
            DECLARE @IDUSUARIO INT = @0
            BEGIN TRAN
            BEGIN TRY
                DELETE FROM MLCREDENCIAL WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLCREDENCIAL
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLLOGTRANSACAO
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLLOCACAO
                WHERE IDTRANSACAO IN ( SELECT IDTRANSACAO FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO )
                DELETE FROM MLTRANSACAO WHERE IDUSUARIODEST = @IDUSUARIO
                DELETE FROM MLUSUARIOADMACESSO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO_MLINTEGRADOR WHERE IDUSUARIO = @IDUSUARIO
                DELETE FROM MLUSUARIO WHERE IDUSUARIO = @IDUSUARIO
                COMMIT TRAN
            END TRY
            BEGIN CATCH
                ROLLBACK TRAN
            END CATCH
        `, [idUsuario]);
    }
    async avisa(idUsuario, token, stUser) {
        if (!token)
            return;
        try {
            await this.fcm.sendAdmAuthorization({
                application: AppBffPendingService_1.APLICACAO,
                token,
                correlationId: String(idUsuario),
                stUser,
            });
        }
        catch (error) {
            this.logger.warn(`Decisao gravada para o usuario ${idUsuario}, mas o aviso ao morador nao saiu -> ${error instanceof Error ? error.message : error}`);
        }
    }
    async notifyModulocker(userId) {
        try {
            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffPendingService_1.TASK_NOTIFY_USER,
                AppBffPendingService_1.TASK_PENDING,
                Number(userId),
                AppBffPendingService_1.TASK_NOTE,
            ]) ?? [];
            modulocker_dispatch_tracker_1.ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffPendingService_1.TASK_NOTIFY_USER,
                idUsuario: Number(userId),
            });
        }
        catch (error) {
            this.logger.warn(`Decisao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`);
        }
    }
};
exports.AppBffPendingService = AppBffPendingService;
AppBffPendingService.APROVADO = 0;
AppBffPendingService.AGUARDANDO = 4;
AppBffPendingService.RECUSADO = 5;
AppBffPendingService.APP_AGUARDANDO = 3;
AppBffPendingService.APP_COM_TOKEN = 2;
AppBffPendingService.APP_SEM_TOKEN = 1;
AppBffPendingService.MIN_TOKEN_LENGTH = 20;
AppBffPendingService.TASK_NOTIFY_USER = 1;
AppBffPendingService.TASK_PENDING = 0;
AppBffPendingService.TASK_NOTE = 'ews027 appBffPendingDecide';
AppBffPendingService.APLICACAO = 'modulocker-condo';
exports.AppBffPendingService = AppBffPendingService = AppBffPendingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        fcm_message_service_1.BusFcmMessageService,
        user_identity_service_1.UserIdentityService])
], AppBffPendingService);
//# sourceMappingURL=app-bff-pending.service.js.map