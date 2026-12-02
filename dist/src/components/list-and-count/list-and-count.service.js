"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListAndCountService = void 0;
const iBaseEntity_1 = require("../ec010.types.modulocker.com.br/baseEntity/iBaseEntity");
const search_generator_1 = require("../ec018.query-filter.modulocker.com.br/core/search-generator");
const mssql_error_translators_1 = require("./mssql-error-translators");
class ListAndCountService {
    constructor() {
        this.repository = undefined;
        this.relations = [];
    }
    async list(filter) {
        let where = filter?.where;
        const order = filter?.ordenation;
        const limit = filter?.take ?? 1000;
        const offset = filter?.skip ?? 0;
        if (where === undefined) {
            where = {};
        }
        let result;
        if ((filter?.relationFilters && filter.relationFilters.length > 0) || filter?.search) {
            const queryBuilder = this.repository.createQueryBuilder('entity');
            const joinedRelations = new Set();
            for (const relationFilter of filter.relationFilters) {
                const relationName = relationFilter.relationPath.split('.')[0];
                if (!joinedRelations.has(relationName)) {
                    queryBuilder.leftJoinAndSelect(`entity.${relationName}`, relationName);
                    joinedRelations.add(relationName);
                }
            }
            for (const relationFilter of filter.relationFilters) {
                const { relationPath, operator, value } = relationFilter;
                switch (operator) {
                    case 'eq':
                        queryBuilder.andWhere(`${relationPath} = :${relationFilter.alias}`, {
                            [relationFilter.alias]: value
                        });
                        break;
                    case 'like':
                        queryBuilder.andWhere(`${relationPath} ILIKE :${relationFilter.alias}`, {
                            [relationFilter.alias]: `${value}%`
                        });
                        break;
                }
            }
            if (where && Object.keys(where).length > 0) {
                for (const [key, val] of Object.entries(where)) {
                    if (typeof val === 'object' && val !== null) {
                        for (const [op, opVal] of Object.entries(val)) {
                            if (op === 'ILike') {
                                queryBuilder.andWhere(`entity.${key} ILIKE :${key}`, { [key]: opVal });
                            }
                        }
                    }
                    else {
                        queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: val });
                    }
                }
            }
            if (filter?.search) {
                search_generator_1.SearchGenerator.applyGoogleSearch(queryBuilder, this.entityClass, filter.search, 'entity');
            }
            queryBuilder.take(limit).skip(offset);
            if (order)
                queryBuilder.orderBy(order);
            result = await queryBuilder.getMany();
        }
        else {
            result = await this.repository.find({
                where: where ?? undefined,
                take: limit,
                skip: offset,
                order: order ?? undefined,
                relations: this.relations,
            });
        }
        const data_view = result.map((view) => view.serialize());
        return {
            info: {
                total: await this.count(filter),
                size: result?.length ?? 0,
                offset: offset,
                limit: limit,
            },
            data: data_view
        };
    }
    async count(filter) {
        let where = filter?.where;
        if (where === undefined) {
            where = {};
        }
        if ((filter?.relationFilters && filter.relationFilters.length > 0) || filter?.search) {
            const queryBuilder = this.repository.createQueryBuilder('entity');
            const joinedRelations = new Set();
            for (const relationFilter of filter.relationFilters) {
                const relationName = relationFilter.relationPath.split('.')[0];
                if (!joinedRelations.has(relationName)) {
                    queryBuilder.leftJoin(`entity.${relationName}`, relationName);
                    joinedRelations.add(relationName);
                }
            }
            for (const relationFilter of filter.relationFilters) {
                const { relationPath, operator, value } = relationFilter;
                switch (operator) {
                    case 'eq':
                        queryBuilder.andWhere(`${relationPath} = :${relationFilter.alias}`, {
                            [relationFilter.alias]: value
                        });
                        break;
                    case 'like':
                        queryBuilder.andWhere(`${relationPath} ILIKE :${relationFilter.alias}`, {
                            [relationFilter.alias]: `${value}%`
                        });
                        break;
                }
            }
            if (where && Object.keys(where).length > 0) {
                for (const [key, val] of Object.entries(where)) {
                    if (typeof val === 'object' && val !== null) {
                        for (const [op, opVal] of Object.entries(val)) {
                            if (op === 'ILike') {
                                queryBuilder.andWhere(`entity.${key} ILIKE :${key}`, { [key]: opVal });
                            }
                        }
                    }
                    else {
                        queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: val });
                    }
                }
            }
            if (filter?.search) {
                search_generator_1.SearchGenerator.applyGoogleSearch(queryBuilder, this.entityClass, filter.search, 'entity');
            }
            return await queryBuilder.getCount();
        }
        else {
            return await this.repository.count({
                where: where ?? undefined,
            });
        }
    }
    async changeLifeState(entity, state) {
        entity.state = state;
        return await this.repository.save(entity, {
            reload: true
        });
    }
    async inactive(id) {
        const entity = await this.repository.findOne({
            where: { id },
            relations: this.relations,
        });
        if (!entity) {
            throw new Error(`Entidade com ID ${id} não encontrada`);
        }
        return await this.changeLifeState(entity, iBaseEntity_1.EntityLifeState.inactive);
    }
    async reactive(id) {
        const entity = await this.repository.findOne({
            where: { id },
            relations: this.relations,
        });
        if (!entity) {
            throw new Error(`Entidade com ID ${id} não encontrada`);
        }
        return await this.changeLifeState(entity, iBaseEntity_1.EntityLifeState.active);
    }
    async update(updateData) {
        if (!updateData.id)
            throw new Error('id é obrigatório para atualização');
        const existingEntity = await this.repository.findOne({
            where: { idx: updateData.idx },
            relations: this.relations,
        });
        if (!existingEntity)
            throw new Error(`Entidade não localizada`);
        try {
            const { id, idx, createdAt, ...dataToUpdate } = updateData;
            const entityToUpdate = this.repository.merge(existingEntity, dataToUpdate);
            return await this.repository.save(entityToUpdate, {
                reload: true
            });
        }
        catch (error) {
            const translated = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }
}
exports.ListAndCountService = ListAndCountService;
//# sourceMappingURL=list-and-count.service.js.map