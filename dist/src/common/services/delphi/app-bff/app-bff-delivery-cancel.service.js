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
var AppBffDeliveryCancelService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffDeliveryCancelService = exports.BoxNotReleasedError = exports.CancelNotAllowedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_purge_box_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/ews005/legacy-purge-box/legacy-purge-box.service");
const fcm_message_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service");
const wpp_message_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service");
class CancelNotAllowedError extends Error {
}
exports.CancelNotAllowedError = CancelNotAllowedError;
class BoxNotReleasedError extends Error {
}
exports.BoxNotReleasedError = BoxNotReleasedError;
let AppBffDeliveryCancelService = AppBffDeliveryCancelService_1 = class AppBffDeliveryCancelService {
    constructor(dataSource, purgeBox, fcm, wpp) {
        this.dataSource = dataSource;
        this.purgeBox = purgeBox;
        this.fcm = fcm;
        this.wpp = wpp;
        this.logger = new common_1.Logger(AppBffDeliveryCancelService_1.name);
    }
    async cancel(request) {
        const idTransacao = Number(request?.transactionId);
        const idUsuario = Number(request?.requesterId);
        if (!idTransacao || !idUsuario) {
            throw new CancelNotAllowedError('Verifique se o usuario e administrador ou se a transacao existe.');
        }
        const alvo = await this.target(idTransacao, idUsuario);
        await this.execute(idTransacao, alvo, `administrador ${idUsuario}`);
    }
    async cancelFromPlatform(idTransacao, operador) {
        if (!idTransacao)
            throw new CancelNotAllowedError('Transacao invalida.');
        const alvo = await this.targetByDelivery(idTransacao);
        await this.execute(idTransacao, alvo, operador);
    }
    async execute(idTransacao, alvo, operador) {
        const resposta = await this.purgeBox.purgeBox({
            serialNumber: alvo.serial,
            tid: idTransacao,
            box: alvo.box,
        });
        if (!resposta?.ok) {
            throw new BoxNotReleasedError(resposta?.message || 'Falha ao acessar MCM');
        }
        await this.settle(idTransacao);
        this.logger.log(`Entrega ${idTransacao} cancelada por ${operador}`);
        await this.avisa(idTransacao, alvo);
        await this.avisaPorWhatsApp(idTransacao, alvo);
    }
    async targetByDelivery(idTransacao) {
        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 ${AppBffDeliveryCancelService_1.COLUNAS}
            FROM MLLOCACAO L WITH(NOLOCK)
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                ${AppBffDeliveryCancelService_1.JUNCOES_DO_AVISO}
            WHERE L.IDTRANSACAO = @0
            ORDER BY L.IDLOCACAO DESC
        `, [idTransacao]) ?? [];
        if (!linha)
            throw new CancelNotAllowedError('Transacao sem caixa ocupada no legado.');
        return AppBffDeliveryCancelService_1.toAlvo(linha);
    }
    async target(idTransacao, idUsuario) {
        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 ${AppBffDeliveryCancelService_1.COLUNAS}
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO )
                JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( G.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( M.IDMODULE = UL.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDMCM = M.IDMCM AND L.IDTRANSACAO = @0 )
                JOIN MLBOX B WITH(NOLOCK) ON ( L.IDBOX = B.IDBOX )
                JOIN MLTRANSACAO T WITH(NOLOCK) ON ( T.IDTRANSACAO = L.IDTRANSACAO )
                ${AppBffDeliveryCancelService_1.JUNCOES_DO_AVISO}
            WHERE U.IDUSUARIO = @1
              AND ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
              AND ISNULL(GU.FLUSERADM, 0) = 1
        `, [idTransacao, idUsuario]) ?? [];
        if (!linha) {
            throw new CancelNotAllowedError('Verifique se o usuario e administrador ou se a transacao existe.');
        }
        return AppBffDeliveryCancelService_1.toAlvo(linha);
    }
    static toAlvo(linha) {
        return {
            serial: String(linha.SNMCM ?? ''),
            box: Number(linha.TAG ?? 0),
            idBox: String(linha.IDBOX ?? ''),
            locker: String(linha.DSMCM ?? ''),
            token: String(linha.TOKEN ?? ''),
            status: Number(linha.STTRANSACAO ?? 0),
            nome: String(linha.NMUSUARIO ?? ''),
            telefone: String(linha.TELEFONE ?? ''),
            local: `${linha.DSINSTALL ?? ''} : ${linha.DSMCM ?? ''}`,
            avisaPorWhatsApp: Number(linha.NOTIFYWPP ?? 0) === 1
                && Number(linha.FLGNOTIF ?? 0) === 1
                && Number(linha.BLOCKWHATSAPP ?? 0) !== 1,
            gmt: Number(linha.GMT ?? 0),
            uuidTransacao: String(linha.UUIDTRANSACAO ?? '').toLowerCase(),
        };
    }
    async avisa(idTransacao, alvo) {
        if (!alvo.token)
            return;
        try {
            await this.fcm.sendCancelDelivery({
                application: AppBffDeliveryCancelService_1.APLICACAO,
                token: alvo.token,
                correlationId: String(idTransacao),
                credentialId: idTransacao,
                box: alvo.idBox,
                canceledAt: AppBffDeliveryCancelService_1.agora(),
                locker: alvo.locker,
            });
        }
        catch (error) {
            this.logger.warn(`Entrega ${idTransacao} cancelada, mas o aviso ao morador nao saiu -> ${error instanceof Error ? error.message : error}`);
        }
    }
    async avisaPorWhatsApp(idTransacao, alvo) {
        if (!alvo.avisaPorWhatsApp || !alvo.telefone)
            return;
        if (AppBffDeliveryCancelService_1.PENDENTES.includes(alvo.status))
            return;
        const local = new Date(Date.now() + alvo.gmt * 3_600_000);
        const dois = (n) => String(n).padStart(2, '0');
        try {
            const criada = await this.wpp.sendCondoDeliveryCanceled({
                to: alvo.telefone,
                name: alvo.nome,
                location: alvo.local,
                box: String(alvo.box),
                date: `${dois(local.getUTCDate())}/${dois(local.getUTCMonth() + 1)}/${local.getUTCFullYear()}`,
                time: `${dois(local.getUTCHours())}:${dois(local.getUTCMinutes())}`,
                ...(alvo.uuidTransacao && { transactionId: alvo.uuidTransacao }),
            });
            if (!criada) {
                this.logger.warn(`Entrega ${idTransacao} cancelada, mas o ews003 recusou o WhatsApp ao morador`);
            }
        }
        catch (error) {
            this.logger.warn(`Entrega ${idTransacao} cancelada, mas o WhatsApp ao morador nao saiu -> ${error instanceof Error ? error.message : error}`);
        }
    }
    static agora() {
        const d = new Date();
        const dois = (n) => String(n).padStart(2, '0');
        return `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} `
            + `${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
    }
    async settle(idTransacao) {
        const runner = this.dataSource.createQueryRunner();
        await runner.connect();
        await runner.startTransaction();
        try {
            await runner.query(`UPDATE MLLOCACAO SET DHFIM = GETUTCDATE() WHERE IDTRANSACAO = @0`, [idTransacao]);
            await runner.query(`
                UPDATE MLTRANSACAO
                SET STTRANSACAO = @1, DHTRANSACAO = GETUTCDATE()
                WHERE IDTRANSACAO = @0 AND STTRANSACAO <> @2
            `, [
                idTransacao,
                AppBffDeliveryCancelService_1.OPERACAO_CANCELADA_BACKOFFICE,
                AppBffDeliveryCancelService_1.RETIRADA,
            ]);
            await runner.query(`
                INSERT INTO MLLOGTRANSACAO ( IDSTTRANSACAO, IDTRANSACAO, DHLOGTRANSACAO, OBS )
                VALUES ( @1, @0, GETUTCDATE(), @2 )
            `, [
                idTransacao,
                AppBffDeliveryCancelService_1.OPERACAO_CANCELADA_BACKOFFICE,
                AppBffDeliveryCancelService_1.OBSERVACAO_CANCELADA_BACKOFFICE,
            ]);
            await runner.commitTransaction();
        }
        catch (error) {
            await runner.rollbackTransaction();
            throw error;
        }
        finally {
            await runner.release();
        }
    }
};
exports.AppBffDeliveryCancelService = AppBffDeliveryCancelService;
AppBffDeliveryCancelService.OPERACAO_CANCELADA_BACKOFFICE = 12;
AppBffDeliveryCancelService.OPERACAO_ABORTADA = 9;
AppBffDeliveryCancelService.RETIRADA = 5;
AppBffDeliveryCancelService.OBSERVACAO = 'CANCELAMENTO REALIZADO PELO ADM';
AppBffDeliveryCancelService.OBSERVACAO_CANCELADA_BACKOFFICE = 'CANCELAMENTO REALIZADO PELO BACKOFFICE VIA NODEJS';
AppBffDeliveryCancelService.PENDENTES = [7, 8];
AppBffDeliveryCancelService.APLICACAO = 'modulocker-condo';
AppBffDeliveryCancelService.COLUNAS = `
        MCM.SNMCM, B.TAG, B.IDBOX, MCM.DSMCM, D.TOKEN,
        T.STTRANSACAO, T.FLGNOTIF, D.NMUSUARIO, D.TELEFONE, D.NOTIFYWPP,
        A.DSINSTALL, F.GMT, MP.VALOR AS BLOCKWHATSAPP, T.UUIDTRANSACAO
    `;
AppBffDeliveryCancelService.JUNCOES_DO_AVISO = `
        LEFT JOIN MLUSUARIO D WITH(NOLOCK) ON ( D.IDUSUARIO = T.IDUSUARIODEST )
        LEFT JOIN MLINSTALL A WITH(NOLOCK) ON ( A.IDINSTALL = MCM.IDINSTALL )
        LEFT JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = MCM.IDENDERECO )
        LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
        LEFT JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
        LEFT JOIN MLMCMPARAMETER MP WITH(NOLOCK) ON ( MP.IDMCM = MCM.IDMCM AND MP.CHAVE = 'BLOCK WHATSAPP' )
    `;
exports.AppBffDeliveryCancelService = AppBffDeliveryCancelService = AppBffDeliveryCancelService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        legacy_purge_box_service_1.BusLegacyPurgeBoxService,
        fcm_message_service_1.BusFcmMessageService,
        wpp_message_service_1.BusWppMessageService])
], AppBffDeliveryCancelService);
//# sourceMappingURL=app-bff-delivery-cancel.service.js.map