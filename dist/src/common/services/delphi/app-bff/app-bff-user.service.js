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
var AppBffUserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffUserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const app_bff_read_interface_1 = require("../../../../components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface");
let AppBffUserService = AppBffUserService_1 = class AppBffUserService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(AppBffUserService_1.name);
    }
    static withoutBraces(value) {
        if (!value)
            return '';
        return value.startsWith('{') && value.endsWith('}')
            ? value.slice(1, -1)
            : value;
    }
    async readUser(request) {
        const user = await this.readScalars(request);
        if (!user)
            return null;
        user.condos = await this.readCondos(user.id);
        return user;
    }
    async readScalars(request) {
        const { where, parameters } = this.lookupFilter(request);
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, U.TOKEN, U.OBS, U.GUID,
                U.SYSTEMOP, U.VERSIONOP, U.NOTIFYWPP, U.IDSTAPP,
                U.FLCADEIRANTE, U.FLRECEIVEINCOMMONBOXES, U.STUSUARIO, U.SENHA
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM )
            ${where}
            ORDER BY U.IDUSUARIO ASC
        `, parameters);
        if (!rows?.length)
            return null;
        const row = rows[0];
        return {
            id: String(row.IDUSUARIO),
            name: row.NMUSUARIO ?? '',
            phone: row.TELEFONE ?? '',
            pushToken: row.TOKEN ?? '',
            deviceKey: row.GUID ?? '',
            operatingSystem: row.SYSTEMOP ?? '',
            appVersion: row.VERSIONOP ?? '',
            hasAccessibility: Number(row.FLCADEIRANTE ?? 0) === 1,
            receiveOnRegularBoxes: Number(row.FLRECEIVEINCOMMONBOXES ?? 0) === 1,
            notifyWhatsapp: Number(row.NOTIFYWPP ?? 0) === 1,
            notes: row.OBS ?? '',
            appStatus: Number(row.IDSTAPP) || undefined,
            accountStatus: Number(row.STUSUARIO ?? 0),
            managerPassword: row.SENHA ?? '',
            condos: [],
        };
    }
    lookupFilter(request) {
        switch (request.lookup) {
            case app_bff_read_interface_1.AppBffUserLookup.Phone:
                return {
                    where: `WHERE ( GU.STUSUARIO = 0 OR GU.STUSUARIO IS NULL )
                            AND U.TELEFONE = @0`,
                    parameters: [request.value],
                };
            case app_bff_read_interface_1.AppBffUserLookup.Email:
                return {
                    where: `WHERE ( GU.STUSUARIO = 0 OR GU.STUSUARIO = 3 OR GU.STUSUARIO IS NULL )
                            AND U.EMAIL = @0`,
                    parameters: [request.value],
                };
            case app_bff_read_interface_1.AppBffUserLookup.Id:
            default:
                return { where: `WHERE U.IDUSUARIO = @0`, parameters: [Number(request.value)] };
        }
    }
    async readCondos(userId) {
        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                MCM.IDMCM, MCM.DSMCM, GU.FLUSERADM, GU.STUSUARIO,
                E.IDENDERECO, E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP,
                C.DSCIDADE, UF.UF, INS.IDSITE, INS.DSINSTALL,
                ISNULL(PO.VALOR, 0) ENTREGADOR
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLOWNER O ON ( GRUS.IDOWNER = O.IDOWNER )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = MCM.IDMCM )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCIDADE C ON ( E.IDCIDADE = C.IDCIDADE )
                JOIN MLUF UF ON ( C.IDUF = UF.IDUF )
                JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLPARAMETROOPERACIONAL PO ON ( PO.CHAVE = @1 AND PO.IDMCM = MCM.IDMCM )
            WHERE U.IDUSUARIO = @0
        `, [Number(userId), AppBffUserService_1.COURIER_PARAMETER_KEY]);
        const condos = [];
        for (const row of rows ?? []) {
            condos.push({
                modulockerId: String(row.IDMCM),
                modulockerDescription: row.DSMCM ?? '',
                siteId: row.IDSITE ?? '',
                siteDescription: row.DSINSTALL ?? '',
                street: row.LOGRADOURO ?? '',
                number: row.NUMERO ?? '',
                district: row.BAIRRO ?? '',
                zipCode: row.CEP ?? '',
                city: row.DSCIDADE ?? '',
                state: row.UF ?? '',
                isManager: Number(row.FLUSERADM ?? 0) === 1,
                isCourier: Number(row.ENTREGADOR ?? 0) === 1,
                courierMode: Number(row.ENTREGADOR ?? 0),
                membership: Number(row.STUSUARIO ?? 0) === 4
                    ? app_bff_read_interface_1.AppBffMembership.Pending
                    : app_bff_read_interface_1.AppBffMembership.Active,
                status: Number(row.STUSUARIO ?? 0),
                addressId: String(row.IDENDERECO),
                complements: await this.readComplements(row.IDENDERECO, userId),
            });
        }
        return condos;
    }
    async readComplements(addressId, userId) {
        const rows = await this.dataSource.query(`
            SELECT
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, TCMC.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO USUEND ON ( USUEND.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO TCMC
                    ON ( TCMC.IDMCM = USUEND.IDMCM AND TCMC.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE C.IDENDERECO = @0
              AND USUEND.IDUSUARIO = @1
            ORDER BY TCMC.ORDEM
        `, [addressId, Number(userId)]);
        return (rows ?? []).map((row) => ({
            id: String(row.IDCOMPLEMENTO),
            kindId: String(row.IDTIPOCOMPLEMENTO),
            kindUuid: AppBffUserService_1.withoutBraces(row.UUIDTIPOCOMPLEMENTO),
            kindLabel: row.DSCOMPLEMENTO ?? '',
            value: row.VLCOMPLEMENTO ?? '',
            order: Number(row.ORDEM ?? 0),
        }));
    }
};
exports.AppBffUserService = AppBffUserService;
AppBffUserService.COURIER_PARAMETER_KEY = 'ENTREGADOR';
exports.AppBffUserService = AppBffUserService = AppBffUserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], AppBffUserService);
//# sourceMappingURL=app-bff-user.service.js.map