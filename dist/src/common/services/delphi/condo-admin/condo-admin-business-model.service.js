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
var CondoAdminBusinessModelService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CondoAdminBusinessModelService = exports.CondoAdminBusinessModelRefusedError = exports.CondoAdminBusinessModelConflictError = exports.CondoAdminBusinessModelNotFoundError = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const modulocker_dispatch_status_service_1 = require("./modulocker-dispatch-status.service");
class CondoAdminBusinessModelNotFoundError extends Error {
}
exports.CondoAdminBusinessModelNotFoundError = CondoAdminBusinessModelNotFoundError;
class CondoAdminBusinessModelConflictError extends Error {
}
exports.CondoAdminBusinessModelConflictError = CondoAdminBusinessModelConflictError;
class CondoAdminBusinessModelRefusedError extends Error {
}
exports.CondoAdminBusinessModelRefusedError = CondoAdminBusinessModelRefusedError;
let CondoAdminBusinessModelService = CondoAdminBusinessModelService_1 = class CondoAdminBusinessModelService {
    constructor(dataSource, dispatch) {
        this.dataSource = dataSource;
        this.dispatch = dispatch;
    }
    async find(uuidMcm, scopedCondoIds) {
        return this.view(await this.findModulocker(uuidMcm, scopedCondoIds));
    }
    async create(uuidMcm, parameter, scopedCondoIds) {
        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        const key = this.checkKey(parameter?.key);
        const value = this.checkValue(key, parameter?.value);
        await this.dataSource.transaction(async (tx) => {
            if (await this.hasKey(tx, mcm, key))
                throw new CondoAdminBusinessModelConflictError(`A chave ${key} já existe`);
            await tx.query(`
                INSERT INTO MLPARAMETROOPERACIONAL ( CHAVE, IDMCM, VALOR ) VALUES ( @0, @1, @2 )
            `, [key, Number(mcm.IDMCM), value]);
            await this.enqueue(tx, mcm);
        });
        return this.view(mcm);
    }
    async update(uuidMcm, key, value, scopedCondoIds) {
        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        const checked = this.checkValue(key, value);
        await this.dataSource.transaction(async (tx) => {
            await this.requireKey(tx, mcm, key);
            await tx.query(`
                UPDATE MLPARAMETROOPERACIONAL SET VALOR = @2 WHERE IDMCM = @0 AND CHAVE = @1
            `, [Number(mcm.IDMCM), key, checked]);
            await this.enqueue(tx, mcm);
        });
        return this.view(mcm);
    }
    async remove(uuidMcm, key, scopedCondoIds) {
        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        await this.dataSource.transaction(async (tx) => {
            await this.requireKey(tx, mcm, key);
            await tx.query(`
                DELETE FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 AND CHAVE = @1
            `, [Number(mcm.IDMCM), key]);
            await this.enqueue(tx, mcm);
        });
        return this.view(mcm);
    }
    async send(uuidMcm, scopedCondoIds) {
        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);
        if ((mcm.IP ?? CondoAdminBusinessModelService_1.NO_IP) === CondoAdminBusinessModelService_1.NO_IP
            || Number(mcm.STMCM ?? 0) !== 0)
            throw new CondoAdminBusinessModelRefusedError('Modulocker desativado ou sem IP');
        await this.dataSource.transaction((tx) => this.enqueue(tx, mcm));
        return this.view(mcm);
    }
    enqueue(tx, mcm) {
        return this.dispatch.enqueue(tx, 'config', { idMcm: Number(mcm.IDMCM) }, CondoAdminBusinessModelService_1.TASK_NOTE);
    }
    async hasKey(tx, mcm, key) {
        const [existing] = await tx.query(`
            SELECT 1 found FROM MLPARAMETROOPERACIONAL WHERE IDMCM = @0 AND CHAVE = @1
        `, [Number(mcm.IDMCM), String(key ?? '')]) ?? [];
        return !!existing;
    }
    async requireKey(tx, mcm, key) {
        if (!(await this.hasKey(tx, mcm, key)))
            throw new CondoAdminBusinessModelNotFoundError(`Chave ${key} não localizada`);
    }
    checkKey(key) {
        const checked = String(key ?? '').trim();
        if (!checked || checked.length > CondoAdminBusinessModelService_1.MAX_LENGTH || /["\\\u0000-\u001f]/.test(checked))
            throw new CondoAdminBusinessModelRefusedError('Chave inválida');
        return checked;
    }
    checkValue(key, value) {
        if (typeof value !== 'string' || !value.trim() || value.length > CondoAdminBusinessModelService_1.MAX_LENGTH)
            throw new CondoAdminBusinessModelRefusedError('Valor inválido');
        if (key.toUpperCase() === CondoAdminBusinessModelService_1.QUOTED_KEY) {
            if (/["\\\u0000-\u001f]/.test(value))
                throw new CondoAdminBusinessModelRefusedError('Valor inválido');
            return value;
        }
        try {
            JSON.parse(value);
        }
        catch {
            throw new CondoAdminBusinessModelRefusedError(`O valor de ${key} precisa ser um valor JSON, como 1 ou "texto"`);
        }
        return value;
    }
    async view(mcm) {
        const idMcm = Number(mcm.IDMCM);
        const rows = await this.dataSource.query(`
            SELECT CHAVE, VALOR FROM MLPARAMETROOPERACIONAL WITH(NOLOCK) WHERE IDMCM = @0 ORDER BY CHAVE
        `, [idMcm]) ?? [];
        const [status] = await this.dispatch.statusOf('config', { idMcm }, [idMcm]);
        return {
            modulockerId: mcm.uuidMcm,
            mlSN: mcm.SNMCM ?? '',
            parameters: rows.map((row) => ({ key: row.CHAVE, value: row.VALOR ?? '' })),
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }
    async findModulocker(uuidMcm, scopedCondoIds) {
        if (scopedCondoIds?.length === 0)
            throw new CondoAdminBusinessModelNotFoundError('Modulocker não localizado');
        const params = [String(uuidMcm ?? '').toLowerCase()];
        let scope = '1 = 1';
        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }
        const [row] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.IP, M.STMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) = @0 AND ${scope}
        `, params) ?? [];
        if (!row)
            throw new CondoAdminBusinessModelNotFoundError('Modulocker não localizado');
        return row;
    }
};
exports.CondoAdminBusinessModelService = CondoAdminBusinessModelService;
CondoAdminBusinessModelService.TASK_NOTE = 'ews027 condoAdminBusinessModel';
CondoAdminBusinessModelService.NO_IP = '0.0.0.0';
CondoAdminBusinessModelService.MAX_LENGTH = 100;
CondoAdminBusinessModelService.QUOTED_KEY = 'CONTACTPHONE';
exports.CondoAdminBusinessModelService = CondoAdminBusinessModelService = CondoAdminBusinessModelService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        modulocker_dispatch_status_service_1.ModulockerDispatchStatusService])
], CondoAdminBusinessModelService);
//# sourceMappingURL=condo-admin-business-model.service.js.map