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
exports.ModulockerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const list_and_count_service_1 = require("../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const MlMcm_entity_1 = require("../../models/delphi/MlMcm/MlMcm.entity");
let ModulockerService = class ModulockerService extends list_and_count_service_1.ListAndCountService {
    constructor(mlMcmRepo) {
        super();
        this.mlMcmRepo = mlMcmRepo;
        this.repository = mlMcmRepo;
        this.entityClass = MlMcm_entity_1.MlMcm;
        this.relations = [];
    }
    validaFilter(filter) {
        if (filter === undefined) {
            filter = {
                where: {},
                skip: 0,
                take: 100,
                ordenation: {}
            };
        }
        else {
            if (filter?.where === undefined)
                filter.where = {};
            if (filter?.ordenation === undefined)
                filter.ordenation = {};
            if (filter?.take === undefined)
                filter.take = 100;
            if (filter?.skip === undefined)
                filter.skip = 0;
        }
        return filter;
    }
    async list(filter) {
        filter = this.validaFilter(filter);
        let modulockers = await this.mlMcmRepo.find({
            where: filter.where,
            take: filter.take,
            skip: filter.skip,
            order: filter.ordenation,
            relations: [
                'condo',
                'endereco.cidade.uf'
            ]
        });
        return {
            info: {
                total: await this.count(filter),
                size: modulockers?.length ?? 0,
                offset: filter?.skip ?? 0,
                limit: filter?.take ?? 0,
            },
            data: modulockers
        };
    }
    async count(filter) {
        filter = this.validaFilter(filter);
        return await this.mlMcmRepo.count({
            where: filter.where,
            skip: filter.skip,
            take: filter.take,
            order: filter.ordenation,
        });
    }
    async findBySerialNumber(serialNumber) {
        if (serialNumber === null || serialNumber === undefined || serialNumber.length === 0)
            throw new Error('É obrigatório informar o número de série');
        let modulocker = await this.mlMcmRepo.findOne({
            where: {
                snMcm: serialNumber
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        if (!modulocker)
            throw new Error('Não existe modulocker com o serialnumber informado ' + serialNumber);
        modulocker.descriptionMcm = `${modulocker.condo?.description}: ${modulocker.descriptionMcm}`;
        delete modulocker.condo;
        return modulocker;
    }
    async findByCondoId(condoId) {
        let modulockers = await this.mlMcmRepo.find({
            where: {
                condo: { id: condoId }
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        return modulockers;
    }
    async listBySerialNumbers(dto) {
        let modulockers = await this.mlMcmRepo.find({
            where: {
                snMcm: (0, typeorm_2.In)(dto.serialNumbers)
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        });
        if (!modulockers)
            throw new Error('Falha ao buscar Modulockers');
        common_1.Logger.debug('Modulockers -> ' + JSON.stringify(modulockers, undefined, 2));
        return modulockers;
    }
    async updateModulockerCondoInfo(data) {
        if (data === undefined || data === null)
            throw new Error('Parametros inválidos');
        const modulocker = await this.repository.findOne({
            where: {
                uuidMcm: data.id,
            }
        });
        if (modulocker === undefined || modulocker === null)
            throw new Error('Modulocker inválido');
        try {
            if (data?.description)
                modulocker.descriptionMcm = data.description;
            if (data?.observation)
                modulocker.observation = data.observation;
            if (data?.enableOfflinePickup)
                modulocker.enableOfflinePickup = data.enableOfflinePickup;
            if (data?.validityMinutes)
                modulocker.validityMinutes = data.validityMinutes;
            if (data?.isBrokerModulocker)
                modulocker.isBrokerModulocker = data.isBrokerModulocker;
            return await this.mlMcmRepo.save(modulocker, { reload: true, });
        }
        catch (error) {
            const translated = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }
};
exports.ModulockerService = ModulockerService;
exports.ModulockerService = ModulockerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlMcm_entity_1.MlMcm)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ModulockerService);
//# sourceMappingURL=modulocker.service.js.map