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
var AppBffDoorResolveService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffDoorResolveService = exports.DoorNotResolvedError = exports.DoorResolveNotAllowedError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const legacy_door_resolve_service_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/ews005/legacy-door-resolve/legacy-door-resolve.service");
class DoorResolveNotAllowedError extends Error {
}
exports.DoorResolveNotAllowedError = DoorResolveNotAllowedError;
class DoorNotResolvedError extends Error {
}
exports.DoorNotResolvedError = DoorNotResolvedError;
let AppBffDoorResolveService = AppBffDoorResolveService_1 = class AppBffDoorResolveService {
    constructor(dataSource, porta) {
        this.dataSource = dataSource;
        this.porta = porta;
        this.logger = new common_1.Logger(AppBffDoorResolveService_1.name);
    }
    async resolve(request) {
        const idTransacao = Number(request?.transactionId);
        const comando = Number(request?.command);
        if (!idTransacao) {
            throw new DoorResolveNotAllowedError('Transacao nao localizada');
        }
        const entrega = await this.deliveryOf(idTransacao);
        const resposta = await this.porta.resolve({
            serialNumber: entrega.serial,
            tid: idTransacao,
            command: comando,
            userId: entrega.idUsuarioDest,
            boxTag: entrega.tag,
        });
        if (!resposta?.ok) {
            throw new DoorNotResolvedError(resposta?.message || 'Falha ao acessar MCM');
        }
        await this.settle(idTransacao, comando);
        this.logger.log(`Porta da entrega ${idTransacao} resolvida com o comando ${comando}`);
    }
    async deliveryOf(idTransacao) {
        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 MCM.SNMCM, B.TAG, T.IDUSUARIODEST
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
            WHERE T.IDTRANSACAO = @0
        `, [idTransacao]) ?? [];
        if (!linha?.SNMCM) {
            throw new DoorResolveNotAllowedError('Transacao nao localizada');
        }
        return {
            serial: String(linha.SNMCM),
            tag: Number(linha.TAG ?? 0),
            idUsuarioDest: Number(linha.IDUSUARIODEST ?? 0),
        };
    }
    async settle(idTransacao, comando) {
        const estado = comando === AppBffDoorResolveService_1.COMANDO_CONCLUIR
            ? AppBffDoorResolveService_1.CONCLUINDO
            : comando === AppBffDoorResolveService_1.COMANDO_CANCELAR
                ? AppBffDoorResolveService_1.CANCELANDO
                : undefined;
        if (estado === undefined)
            return;
        await this.dataSource.query(`
            UPDATE MLTRANSACAO SET STTRANSACAO = @1
            WHERE IDTRANSACAO = @0
              AND STTRANSACAO NOT IN (${AppBffDoorResolveService_1.FECHADOS.join(', ')})
        `, [idTransacao, estado]);
    }
};
exports.AppBffDoorResolveService = AppBffDoorResolveService;
AppBffDoorResolveService.CONCLUINDO = 15;
AppBffDoorResolveService.CANCELANDO = 16;
AppBffDoorResolveService.FECHADOS = [5, 6, 9, 10, 12, 15, 16];
AppBffDoorResolveService.COMANDO_CONCLUIR = 0;
AppBffDoorResolveService.COMANDO_CANCELAR = 1;
exports.AppBffDoorResolveService = AppBffDoorResolveService = AppBffDoorResolveService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        legacy_door_resolve_service_1.BusLegacyDoorResolveService])
], AppBffDoorResolveService);
//# sourceMappingURL=app-bff-door-resolve.service.js.map