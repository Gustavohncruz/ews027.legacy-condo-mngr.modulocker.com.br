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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestSupportService = exports.TestSupportBadRequestError = exports.TestSupportNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../constants/database-con-names");
const pickup_password_1 = require("../delphi/crypto/pickup-password");
const test_support_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface");
class TestSupportNotFoundError extends Error {
}
exports.TestSupportNotFoundError = TestSupportNotFoundError;
class TestSupportBadRequestError extends Error {
}
exports.TestSupportBadRequestError = TestSupportBadRequestError;
const STTRANSACAO = {
    [test_support_interface_1.DevDeliveryState.waitingPickup]: 0,
    [test_support_interface_1.DevDeliveryState.deliveryDoorLeftOpen]: 8,
    [test_support_interface_1.DevDeliveryState.deliveryDoorError]: 7,
};
let TestSupportService = class TestSupportService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async modulocker(request) {
        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, I.IDSITE, I.DSINSTALL, M.SNMCM
              FROM MLMCM M WITH(NOLOCK)
              JOIN MLINSTALL I WITH(NOLOCK) ON I.IDINSTALL = M.IDINSTALL
             WHERE M.IDMCM = @0`, [Number(request?.idMcm)]);
        if (!rows?.length)
            throw new TestSupportNotFoundError('IDMCM nao existe no legado');
        return {
            idMcm: Number(rows[0].IDMCM),
            idSite: rows[0].IDSITE,
            name: rows[0].DSINSTALL,
            serialNumber: rows[0].SNMCM,
        };
    }
    async makeManager(request) {
        const rows = await this.dataSource.query(`
            DECLARE @promovidos TABLE (IDUSUARIO INT);

            UPDATE GU SET GU.FLUSERADM = 1, GU.FLMANAGEMENTAPP = 1, GU.STUSUARIO = 0
            OUTPUT INSERTED.IDUSUARIO INTO @promovidos
              FROM MLGRUPOUSUARIO_MLUSUARIO GU
              JOIN MLGRUPOUSUARIO G ON G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO
              JOIN MLUNIDADELOGICA UL ON UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA
              JOIN MLMODULE MD ON MD.IDMODULE = UL.IDMODULE
             WHERE GU.IDUSUARIO = @0 AND MD.IDMCM = @1;

            SELECT IDUSUARIO FROM @promovidos`, [Number(request?.idUsuario), Number(request?.idMcm)]);
        if (!rows?.length)
            throw new TestSupportNotFoundError('O usuario nao tem vinculo com o modulocker');
    }
    async createDelivery(request) {
        const idMcm = Number(request?.idMcm);
        const status = STTRANSACAO[request?.state ?? test_support_interface_1.DevDeliveryState.waitingPickup];
        if (status === undefined)
            throw new TestSupportBadRequestError(`O legado nao tem o estado ${request?.state}`);
        const boxes = await this.dataSource.query(`
            SELECT TOP 1 B.IDBOX
              FROM MLBOX B WITH(NOLOCK)
              JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA
              JOIN MLMODULE M WITH(NOLOCK) ON M.IDMODULE = UL.IDMODULE
             WHERE M.IDMCM = @0`, [idMcm]);
        if (!boxes?.length)
            throw new TestSupportNotFoundError('Nenhuma caixa no modulocker');
        const created = await this.dataSource.query(`
            DECLARE @criadas TABLE (IDTRANSACAO INT);

            INSERT INTO MLTRANSACAO
                (IDUSUARIODEST, DHTRANSACAO, TPTRANSACAO, FORMAENVIO, FORMARETIRADA,
                 ORIGEM, STTRANSACAO, PSW, DTSTTRANSACAO, UUIDTRANSACAO, ENTREGADOR,
                 DELIVERYMODE, FLGNOTIF, DHVALIDITY, OBS)
            OUTPUT INSERTED.IDTRANSACAO INTO @criadas
            VALUES (@0, GETUTCDATE(), 0, 0, 0, 0, @2, @1, GETUTCDATE(), NEWID(), 0, 0, 1,
                    DATEADD(day, 2, GETUTCDATE()), 'encomenda de teste');

            SELECT IDTRANSACAO FROM @criadas`, [Number(request?.idUsuario), (0, pickup_password_1.senhaComoOBancoGuarda)(String(request?.password ?? '')), status]);
        const idTransacao = Number(created[0].IDTRANSACAO);
        await this.dataSource.query(`INSERT INTO MLLOCACAO (IDTRANSACAO, IDBOX, IDMCM) VALUES (@0, @1, @2)`, [idTransacao, boxes[0].IDBOX, idMcm]);
        return { idTransacao };
    }
    async pickupDelivery(request) {
        await this.dataSource.query(`UPDATE MLTRANSACAO SET STTRANSACAO = 5, DTSTTRANSACAO = GETUTCDATE() WHERE IDTRANSACAO = @0`, [Number(request?.idTransacao)]);
    }
};
exports.TestSupportService = TestSupportService;
exports.TestSupportService = TestSupportService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], TestSupportService);
//# sourceMappingURL=test-support.service.js.map