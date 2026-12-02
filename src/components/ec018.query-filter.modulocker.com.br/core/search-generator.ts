import { SelectQueryBuilder } from 'typeorm';
import { SearchableColumn, SearchColumnType, getSearchableColumns } from './searchable.decorator';

export class SearchGenerator {
  
  /**
   * Aplica busca estilo Google em um QueryBuilder
   * Tenta encontrar o texto completo em qualquer coluna marcada como pesquisável
   * 
   * @param queryBuilder QueryBuilder do TypeORM
   * @param entityClass Classe da entidade
   * @param searchText Texto a ser buscado
   * @param alias Alias da tabela principal na query
   */
  static applyGoogleSearch<T>(
    queryBuilder: SelectQueryBuilder<T>,
    entityClass: any,
    searchText: string,
    alias: string = 'entity'
  ): SelectQueryBuilder<T> {
    
    if (!searchText || searchText.trim() === '') {
      return queryBuilder;
    }

    const searchableColumns = getSearchableColumns(entityClass);
    
    if (!searchableColumns || searchableColumns.length === 0) {
      return queryBuilder;
    }

    const trimmedSearch = searchText.trim();
    const conditions: string[] = [];
    const parameters: { [key: string]: any } = {};

    searchableColumns.forEach((column, index) => {
      const paramKey = `search_${index}`;
      
      switch (column.type) {
        case SearchColumnType.TEXT:
          conditions.push(`${alias}.${column.name} ILIKE :${paramKey}`);
          parameters[paramKey] = `%${trimmedSearch}%`;
          break;

        case SearchColumnType.NUMERIC:
          // Tenta converter para número
          const numValue = parseFloat(trimmedSearch);
          if (!isNaN(numValue)) {
            conditions.push(`${alias}.${column.name} = :${paramKey}`);
            parameters[paramKey] = numValue;
          }
          break;

        case SearchColumnType.ENUM:
          // Busca por valor do enum (case insensitive)
          if (column.enumObject) {
            const enumValues = Object.values(column.enumObject);
            const matchingEnumValue = enumValues.find(value => 
              String(value).toLowerCase() === trimmedSearch.toLowerCase()
            );
            
            if (matchingEnumValue) {
              conditions.push(`${alias}.${column.name} = :${paramKey}`);
              parameters[paramKey] = matchingEnumValue;
            }
          }
          break;

        case SearchColumnType.RELATION:
          // Busca em campo de relação
          if (column.relationConfig) {
            const relationAlias = `${alias}_${column.relationConfig.relation}`;
            
            // Adiciona JOIN se não existir
            if (!this.hasJoin(queryBuilder, relationAlias)) {
              queryBuilder.leftJoin(`${alias}.${column.relationConfig.relation}`, relationAlias);
            }
            
            conditions.push(`${relationAlias}.${column.relationConfig.field} ILIKE :${paramKey}`);
            parameters[paramKey] = `%${trimmedSearch}%`;
          }
          break;

        case SearchColumnType.DATE:
          // Tenta converter para data
          const dateValue = new Date(trimmedSearch);
          if (!isNaN(dateValue.getTime())) {
            // Busca por data aproximada (mesmo dia)
            const startOfDay = new Date(dateValue);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(dateValue);
            endOfDay.setHours(23, 59, 59, 999);
            
            conditions.push(`${alias}.${column.name} BETWEEN :${paramKey}_start AND :${paramKey}_end`);
            parameters[`${paramKey}_start`] = startOfDay;
            parameters[`${paramKey}_end`] = endOfDay;
          }
          break;
      }
    });

    if (conditions.length > 0) {
      // Une todas as condições com OR (encontrar em qualquer coluna)
      queryBuilder.andWhere(`(${conditions.join(' OR ')})`, parameters);
    }

    return queryBuilder;
  }

  /**
   * Verifica se um JOIN já existe no QueryBuilder
   */
  private static hasJoin(queryBuilder: any, alias: string): boolean {
    const joins = queryBuilder.expressionMap.joinAttributes || [];
    return joins.some((join: any) => join.alias && join.alias.name === alias);
  }

  /**
   * Aplica busca apenas em colunas de texto (método auxiliar para casos mais simples)
   */
  static applyTextSearch<T>(
    queryBuilder: SelectQueryBuilder<T>,
    entityClass: any,
    searchText: string,
    alias: string = 'entity'
  ): SelectQueryBuilder<T> {
    
    if (!searchText || searchText.trim() === '') {
      return queryBuilder;
    }

    const searchableColumns = getSearchableColumns(entityClass);
    
    if (!searchableColumns) {
      return queryBuilder;
    }

    const textColumns = searchableColumns.filter(col => col.type === SearchColumnType.TEXT);
    
    if (textColumns.length === 0) {
      return queryBuilder;
    }

    const trimmedSearch = searchText.trim();
    const conditions = textColumns.map((column, index) => 
      `${alias}.${column.name} ILIKE :textSearch_${index}`
    );

    const parameters: { [key: string]: any } = {};
    textColumns.forEach((_, index) => {
      parameters[`textSearch_${index}`] = `%${trimmedSearch}%`;
    });

    queryBuilder.andWhere(`(${conditions.join(' OR ')})`, parameters);

    return queryBuilder;
  }
}