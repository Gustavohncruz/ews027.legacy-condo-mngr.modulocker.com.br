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
var RegistryDeviceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryDeviceService = void 0;
const crypto_1 = require("crypto");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_status_service_1 = require("../condo-admin/modulocker-dispatch-status.service");
const condo_admin_modulocker_users_send_service_1 = require("../condo-admin/condo-admin-modulocker-users-send.service");
const registry_command_service_1 = require("./registry-command.service");
const registry_query_service_1 = require("./registry-query.service");
let RegistryDeviceService = RegistryDeviceService_1 = class RegistryDeviceService {
    constructor(dataSource, dispatch, usersSend) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
        this.usersSend = usersSend;
    }
    async sendUsers(uuid) {
        try {
            const view = await this.usersSend.send(uuid);
            return { modulockerId: view.modulockerId, kind: 'users', sentToModulocker: view.sentToModulocker };
        }
        catch (error) {
            if (error instanceof condo_admin_modulocker_users_send_service_1.CondoAdminModulockerNotFoundError)
                throw new registry_query_service_1.RegistryModulockerNotFoundError(error.message);
            if (error instanceof condo_admin_modulocker_users_send_service_1.CondoAdminModulockerRefusedError)
                throw new registry_command_service_1.RegistryRefusedError(error.message);
            throw error;
        }
    }
    async sendConfig(uuid, note) {
        const mcm = await this.findMcm(uuid);
        RegistryDeviceService_1.requireIp(mcm);
        const [admin] = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = @0 )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
            WHERE ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 1 AND M.IDMCM = @0
                AND ISNULL(M.STMCM, 0) = 0
        `, [mcm.IDMCM]) ?? [];
        await this.dataSource.transaction((tx) => this.dispatch.enqueue(tx, 'config', { idMcm: mcm.IDMCM, idUsuario: admin ? Number(admin.IDUSUARIO) : undefined }, `${RegistryDeviceService_1.TASK_NOTE}: ${note}`));
        return this.view(mcm, 'config');
    }
    async sendStatus(uuid, kind) {
        return this.view(await this.findMcm(uuid), kind);
    }
    async normalizeBox(uuid, tag) {
        const mcm = await this.findMcm(uuid);
        RegistryDeviceService_1.requireIp(mcm);
        const [box] = await this.dataSource.query(`
            SELECT B.IDBOX
            FROM MLBOX B WITH(NOLOCK)
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE MD.IDMCM = @0 AND B.TAG = @1
        `, [mcm.IDMCM, Number(tag)]) ?? [];
        if (!box)
            throw new registry_query_service_1.RegistryModulockerNotFoundError(`A porta ${tag} não está no modulocker`);
        const commands = [
            {
                url: `/action/v1/${mcm.IDMCM}`,
                body: (tid) => ({ tid, action: 1, args: { list: [{ tag: Number(tag), scenario: 1 }] } }),
            },
            {
                url: `/command/v1/${mcm.IDMCM}`,
                body: (tid) => ({ tid, command: 7, args: { box: Number(tag) } }),
            },
        ];
        const queued = [];
        await this.dataSource.transaction(async (tx) => {
            for (const command of commands) {
                const tid = (0, crypto_1.randomInt)(1, RegistryDeviceService_1.MAX_TID);
                const [row] = await tx.query(`
                    INSERT INTO MLQUEUECMD ( DTCMD, STCMD, URL, BODY, HEADER, HOST, IDMCM )
                    OUTPUT INSERTED.IDQUEUECMD id
                    VALUES ( GETDATE(), 0, @0, @1, @2, @3, @4 )
                `, [
                    command.url,
                    JSON.stringify(command.body(tid)),
                    RegistryDeviceService_1.QUEUE_HEADER,
                    String(mcm.IP).trim(),
                    mcm.IDMCM,
                ]);
                queued.push({ legacyId: Number(row.id), tid, url: command.url });
            }
            await tx.query(`UPDATE MLNOTIFBOXDEFEITO SET BOXNORMALIZADO = 1 WHERE IDBOX = @0`, [Number(box.IDBOX)]);
        });
        return { modulockerId: mcm.uuidMcm, tag: Number(tag), queued };
    }
    async view(mcm, kind) {
        const [status] = await this.dispatch.statusOf(kind, { idMcm: mcm.IDMCM }, [mcm.IDMCM]);
        return {
            modulockerId: mcm.uuidMcm,
            kind,
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }
    async findMcm(uuid) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(uuid ?? '')))
            throw new registry_query_service_1.RegistryModulockerNotFoundError('Modulocker não localizado');
        const [mcm] = await this.dataSource.query(`
            SELECT IDMCM, LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuidMcm, IP FROM MLMCM WITH(NOLOCK) WHERE UUIDMCM = @0
        `, [String(uuid)]) ?? [];
        if (!mcm)
            throw new registry_query_service_1.RegistryModulockerNotFoundError('Modulocker não localizado');
        return { IDMCM: Number(mcm.IDMCM), uuidMcm: mcm.uuidMcm, IP: mcm.IP };
    }
    static requireIp(mcm) {
        const ip = String(mcm.IP ?? '').trim();
        if (!ip || ip === RegistryDeviceService_1.NO_IP)
            throw new registry_command_service_1.RegistryRefusedError('Modulocker sem IP');
    }
};
exports.RegistryDeviceService = RegistryDeviceService;
RegistryDeviceService.NO_IP = '0.0.0.0';
RegistryDeviceService.TASK_NOTE = 'Manutenção do cadastro legado';
RegistryDeviceService.QUEUE_HEADER = 'token=0123456789ABCDEF';
RegistryDeviceService.MAX_TID = 2147483647;
exports.RegistryDeviceService = RegistryDeviceService = RegistryDeviceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService,
        condo_admin_modulocker_users_send_service_1.CondoAdminModulockerUsersSendService])
], RegistryDeviceService);
//# sourceMappingURL=registry-device.service.js.map