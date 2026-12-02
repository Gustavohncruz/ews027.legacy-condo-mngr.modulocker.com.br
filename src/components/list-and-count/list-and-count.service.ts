import { EntityLifeState } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { SearchGenerator } from "src/components/ec018.query-filter.modulocker.com.br/core/search-generator";
import { SystemBaseEntityFull } from "src/components/ec018.query-filter.modulocker.com.br/entity/filter.entity";
import { Repository } from "typeorm";
import { QueryFormaterInterface } from "../ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { MssqlErrorTranslator } from "./mssql-error-translators";

export abstract class ListAndCountService<T> {

    protected repository: Repository<T> = undefined;
    protected relations: string[] = [];
    protected abstract entityClass: any; // Classe da entidade para busca

    /**
     * @brief lista os condomínios cadastrados no sistema
     * @param filter 
     * @returns 
     */
    async list(filter: FilterData): Promise<QueryFormaterInterface> {

        let where = filter?.where;
        const order = filter?.ordenation;
        const limit: number = filter?.take ?? 1000;
        const offset: number = filter?.skip ?? 0;

        if (where === undefined) {
            where = {
                //state: EntityLifeState.active
            };
        }

        let result: any[];

        // Se há filtros de relação ou search, usa QueryBuilder
        if ((filter?.relationFilters && filter.relationFilters.length > 0) || filter?.search) {
            const queryBuilder = this.repository.createQueryBuilder('entity');
            
            // Adiciona joins para as relações necessárias
            const joinedRelations = new Set<string>();
            for (const relationFilter of filter.relationFilters) {
                const relationName = relationFilter.relationPath.split('.')[0];
                if (!joinedRelations.has(relationName)) {
                    queryBuilder.leftJoinAndSelect(`entity.${relationName}`, relationName);
                    joinedRelations.add(relationName);
                }
            }

            // Adiciona filtros de relação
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

            // Adiciona filtros normais
            if (where && Object.keys(where).length > 0) {
                for (const [key, val] of Object.entries(where)) {
                    if (typeof val === 'object' && val !== null) {
                        // Para operadores complexos (like, between, etc)
                        for (const [op, opVal] of Object.entries(val)) {
                            if (op === 'ILike') {
                                queryBuilder.andWhere(`entity.${key} ILIKE :${key}`, { [key]: opVal });
                            }
                        }
                    } else {
                        queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: val });
                    }
                }
            }

            // Aplica busca estilo Google DEPOIS dos filtros
            if (filter?.search) {
                SearchGenerator.applyGoogleSearch(
                    queryBuilder,
                    this.entityClass,
                    filter.search,
                    'entity'
                );
            }

            queryBuilder.take(limit).skip(offset);
            if (order) queryBuilder.orderBy(order);

            result = await queryBuilder.getMany();
        } else {
            // Usa find normal para filtros sem relação
            result = await this.repository.find({
                where: where ?? undefined,
                take: limit,
                skip: offset,
                order: order ?? undefined,
                relations: this.relations,
            });
        }

        const data_view = result.map((view) => (view as SystemBaseEntityFull).serialize());

        return {
            info:{
                total: await this.count(filter),
                size: result?.length ?? 0,
                offset: offset,
                limit: limit,
            },
            data: data_view
        };
    }

    /**
     * @brief Conta de acordo com o filtro
     * @param filter 
     * @returns 
     */
    async count(filter: FilterData): Promise<number> {

        let where = filter?.where;

        if (where === undefined) {
            where = {
                
            };
        }

        // Se há filtros de relação ou search, usa QueryBuilder para count
        if ((filter?.relationFilters && filter.relationFilters.length > 0) || filter?.search) {
            const queryBuilder = this.repository.createQueryBuilder('entity');
            
            // Adiciona joins para as relações necessárias (sem select para otimizar)
            const joinedRelations = new Set<string>();
            for (const relationFilter of filter.relationFilters) {
                const relationName = relationFilter.relationPath.split('.')[0];
                if (!joinedRelations.has(relationName)) {
                    queryBuilder.leftJoin(`entity.${relationName}`, relationName);
                    joinedRelations.add(relationName);
                }
            }

            // Adiciona filtros de relação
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

            // Adiciona filtros normais
            if (where && Object.keys(where).length > 0) {
                for (const [key, val] of Object.entries(where)) {
                    if (typeof val === 'object' && val !== null) {
                        for (const [op, opVal] of Object.entries(val)) {
                            if (op === 'ILike') {
                                queryBuilder.andWhere(`entity.${key} ILIKE :${key}`, { [key]: opVal });
                            }
                        }
                    } else {
                        queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: val });
                    }
                }
            }

            // Aplica busca estilo Google DEPOIS dos filtros
            if (filter?.search) {
                SearchGenerator.applyGoogleSearch(
                    queryBuilder,
                    this.entityClass,
                    filter.search,
                    'entity'
                );
            }

            return await queryBuilder.getCount();
        } else {
            return await this.repository.count({
                where: where ?? undefined,
            });
        }
    }

    /**
     * @brief Altera o estado de vida de uma entidade
     * @param entity 
     * @param state 
     * @returns 
     */
    protected async changeLifeState(entity: SystemBaseEntityFull, state: EntityLifeState): Promise<SystemBaseEntityFull> {
        entity.state = state;
        return await this.repository.save(
            entity as any, {
            reload: true
        }
        );
    }

    /**
     * @brief Marca uma entidade como inativa pelo ID
     * @param id - ID da entidade
     * @returns Entidade atualizada
     */
    async inactive(id: string): Promise<SystemBaseEntityFull> {
        
        const entity = await this.repository.findOne({
            where: { id } as any,
            relations: this.relations,
        });

        if (!entity) {
            throw new Error(`Entidade com ID ${id} não encontrada`);
        }

        return await this.changeLifeState(entity as SystemBaseEntityFull, EntityLifeState.inactive);
    }

    /**
     * @brief Reativa uma entidade pelo ID
     * @param id - ID da entidade
     * @returns Entidade atualizada
     */
    async reactive(id: string): Promise<SystemBaseEntityFull> {
        const entity = await this.repository.findOne({
            where: { id } as any,
            relations: this.relations,
        });

        if (!entity) {
            throw new Error(`Entidade com ID ${id} não encontrada`);
        }

        return await this.changeLifeState(entity as SystemBaseEntityFull, EntityLifeState.active);
    }

    /**
     * @brief Atualiza uma entidade pelo IDX
     * @param updateData - Interface com idx e outros atributos
     * @returns Entidade atualizada
     */
    async update(updateData: any): Promise<SystemBaseEntityFull> {

        if (!updateData.id) throw new Error('id é obrigatório para atualização');
        
        const existingEntity = await this.repository.findOne({
            where: { idx: updateData.idx } as any,
            relations: this.relations,
        });

        if (!existingEntity)  throw new Error(`Entidade não localizada`);

        try {

            const { 
                id, 
                idx, 
                createdAt, 
                ...dataToUpdate 
            } = updateData;

            const entityToUpdate = this.repository.merge(existingEntity, dataToUpdate);

            return await this.repository.save(entityToUpdate, {
                reload: true
            }) as SystemBaseEntityFull;

        } catch (error) {
            const translated = MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }
}