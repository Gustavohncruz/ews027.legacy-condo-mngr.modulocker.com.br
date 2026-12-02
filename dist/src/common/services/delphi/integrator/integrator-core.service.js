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
exports.IntegratorCoreService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const typeorm_2 = require("@nestjs/typeorm");
let IntegratorCoreService = class IntegratorCoreService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async IntegratorUpdate(payloadArray) {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction('READ COMMITTED');
        try {
            const resultList = [];
            for (const integrator of payloadArray) {
                if (!integrator.UUIDINTEGRADOR) {
                    throw new common_1.BadRequestException('O campo UUIDINTEGRADOR é obrigatório.');
                }
                const setClauses = [];
                const params = [];
                let pIndex = 0;
                if (integrator.NMINTEGRADOR !== undefined) {
                    setClauses.push(`NMINTEGRADOR = @${pIndex++}`);
                    params.push(integrator.NMINTEGRADOR.substring(0, 50));
                }
                if (integrator.TELEFONE !== undefined) {
                    setClauses.push(`TELEFONE = @${pIndex++}`);
                    params.push(integrator.TELEFONE.substring(0, 20));
                }
                if (integrator.EMAIL !== undefined) {
                    setClauses.push(`EMAIL = @${pIndex++}`);
                    params.push(integrator.EMAIL.substring(0, 50));
                }
                if (integrator.CONTATO !== undefined) {
                    setClauses.push(`CONTATO = @${pIndex++}`);
                    params.push(integrator.CONTATO.substring(0, 200));
                }
                if (integrator.OBS !== undefined) {
                    setClauses.push(`OBS = @${pIndex++}`);
                    params.push(integrator.OBS.substring(0, 200));
                }
                if (setClauses.length > 0) {
                    const updateSql = `
            UPDATE MLINTEGRADOR 
            SET ${setClauses.join(', ')} 
            WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @${pIndex})
          `;
                    params.push(integrator.UUIDINTEGRADOR);
                    await qr.query(updateSql, params);
                }
                const selectSql = `
          SELECT IDINTEGRADOR 
          FROM MLINTEGRADOR WITH(NOLOCK) 
          WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `;
                const resQuery = await qr.query(selectSql, [integrator.UUIDINTEGRADOR]);
                const idIntegradorBanco = resQuery && resQuery.length > 0 ? resQuery[0].IDINTEGRADOR : 0;
                resultList.push({
                    IDINTEGRADOR: idIntegradorBanco,
                    NMINTEGRADOR: integrator.NMINTEGRADOR,
                    TELEFONE: integrator.TELEFONE,
                    EMAIL: integrator.EMAIL,
                    CONTATO: integrator.CONTATO,
                    OBS: integrator.OBS,
                    UUIDINTEGRADOR: integrator.UUIDINTEGRADOR
                });
            }
            await qr.commitTransaction();
            return resultList;
        }
        catch (error) {
            await qr.rollbackTransaction();
            throw error;
        }
        finally {
            await qr.release();
        }
    }
    async IntegratorDelete(uuidIntegrador) {
        if (!uuidIntegrador || uuidIntegrador.trim() === '') {
            throw new common_1.BadRequestException('O parâmetro UUIDINTEGRADOR é obrigatório.');
        }
        try {
            const deleteSql = `
        DELETE FROM MLINTEGRADOR 
        WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0);
        
        SELECT @@ROWCOUNT AS QTD;
      `;
            const result = await this.dataSource.query(deleteSql, [uuidIntegrador]);
            const qtd = result && result.length > 0 ? result[0].QTD : 0;
            if (qtd === 0) {
                throw new common_1.HttpException('Nenhum registro Encontrado.', common_1.HttpStatus.NO_CONTENT);
            }
            return true;
        }
        catch (error) {
            if (error instanceof common_1.HttpException) {
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new common_1.InternalServerErrorException(errorMessage);
        }
    }
};
exports.IntegratorCoreService = IntegratorCoreService;
exports.IntegratorCoreService = IntegratorCoreService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], IntegratorCoreService);
//# sourceMappingURL=integrator-core.service.js.map