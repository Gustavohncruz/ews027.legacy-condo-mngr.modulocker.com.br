import {
  BadRequestException,
  createParamDecorator,
  Logger,
} from '@nestjs/common';
import { Equal, ILike, Between  } from 'typeorm';
import { FilterGenerator } from './filter-generator';
import { FilterAtrInterface, FilterOperatorsDef } from './filter-types';

const filterOperators: Map<string, any> = new Map<string, any>([
  ['eq', Equal],
  ['like', ILike],
  ['between', Between],
  ['gte', '>='],
  ['lte', '<='],
  ['in', 'IN'], // Adicionando o operador In
]);

const stringOperators = ['eq', 'like', 'between', 'gte', 'lte', 'in'];

const validateArgs = (
  operator: string,
  attribute: string,
  value: string,
  filters: FilterAtrInterface[],
) => {
  Logger.debug(operator, 'filter-extract');
  Logger.debug(attribute, 'filter-extract');
  Logger.debug(value, 'filter-extract');

  for (const filter of filters) {
    const op: FilterOperatorsDef = FilterOperatorsDef[operator];

    if (
      filter.operators.indexOf(op) !== -1 &&
      filter.name === attribute &&
      value.length > 0
    )
      return true;
  }

  return false;
};

const validateParams = (queries: string[], filters: FilterAtrInterface[]) => {
  for (const query of queries) {
    for (const operator of stringOperators) {
      const tokens = query.split(`[${operator}]=`);
      if (tokens?.length === 2) {
        const operator = query.split('[')[1]?.split(']')[0];
        const attribute = query.split('[')[0];
        const value = query.split(']=')[1];
        if (validateArgs(operator, attribute, value, filters)) return true;
      }
    }
  }

  throw new BadRequestException(
    `Filtros inválidos faltam parâmetros na composição da url`,
  );
};

const MakeFilter = (queries: string[], filters: FilterAtrInterface[]) => {
  const queryFilter = {};
  const relationFilters = [];

  for (const query of queries) {
    for (const filter of filters) {
      if (query.indexOf(filter.name) >= 0) {
        const strOperator = query.split('[')[1]?.split(']')[0];
        const operator = FilterOperatorsDef[strOperator];
        const attribute = query.split('[')[0];
        const value = query.split(']=')[1];

        if (filter.isRelation) {
          // Para filtros de relação, armazena separadamente
          relationFilters.push({
            alias: filter.name,
            relationPath: filter.relationPath,
            operator: strOperator,
            value: value,
          });
        } else {
          // Para filtros normais, usa o nome da propriedade real da entidade
          const propertyName = filter.propertyKey || attribute;
          switch (operator) {
            case FilterOperatorsDef.eq:
              queryFilter[propertyName] = value;
              break;
            case FilterOperatorsDef.like:
              queryFilter[propertyName] = {
                [filterOperators.get(strOperator)]: `${value}%`,
              };
              break;
            case FilterOperatorsDef.between:
              queryFilter[propertyName] = {
                [filterOperators.get(strOperator)]: value,
              };
              break;
            case FilterOperatorsDef.gte:
            case FilterOperatorsDef.lte:
              queryFilter[propertyName] = {
                [filterOperators.get(strOperator)]: value,
              };
              break;
            case FilterOperatorsDef.in:
              queryFilter[propertyName] = {
                [filterOperators.get(strOperator)]: `(${value})`,
              };
              break;
          }
        }
      }
    }
  }

  return { queryFilter, relationFilters };
};

const extractLimit = (urlOfIntersct: string) => {
  if (urlOfIntersct.indexOf('limit=') >= 0) {
    let limit = urlOfIntersct.split('limit=');
    if (!limit) return;

    limit = limit[1].split('&');
    return +limit[0];
  }

  return;
};

const extractOffset = (urlOfIntersct: string) => {
  if (urlOfIntersct.indexOf('offset=') >= 0) {
    let offset = urlOfIntersct.split('offset=');
    if (!offset) return;

    offset = offset[1].split('&');
    return +offset[0];
  }

  return;
};

const extractOrdenation = (urlOfIntersct: string, filters: FilterAtrInterface[]) => {
  // Procura por padrão order[campo]=asc ou order[campo]=desc
  const orderMatch = urlOfIntersct.match(/order\[([^\]]+)\]=([^&]*)/);
  if (orderMatch) {
    const filterName = orderMatch[1];
    const direction = orderMatch[2].toLowerCase();
    
    if (direction === 'asc' || direction === 'desc') {
      // Mapeia o nome do filtro para a propriedade real da entidade
      const filter = filters.find(f => f.name === filterName);
      const propertyName = filter?.propertyKey || filterName;
      
      return { [propertyName]: direction.toUpperCase() };
    }
  }
  
  return;
};

const extractSearch = (urlOfIntersct: string) => {
  if (urlOfIntersct.indexOf('&search=') >= 0) {
    let search = urlOfIntersct.split('search=');
    if (!search) return;

    search = search[1].split('&');
    return decodeURIComponent(search[0]); // Decodifica para lidar com caracteres especiais
  }

  return;
};

export interface FilterData {
  where: any;
  skip: number;
  take: number;
  ordenation?: any;
  relations?: string[];
  relationFilters?: Array<{
    alias: string;
    relationPath: string;
    operator: string;
    value: string;
  }>;
  search?: string; // Campo para busca estilo Google
}

export const FilterExtractor = createParamDecorator(
  (target: any, req): FilterData => {
    const className = target.name;
    const originalUrl = decodeURI(req.args[0].originalUrl);

    if (!originalUrl) return;

    const urlOfIntersct = originalUrl?.split('?')[1];
    if (!urlOfIntersct || urlOfIntersct.length === 0) return;

    const take = extractLimit(urlOfIntersct);
    const skip = extractOffset(urlOfIntersct);
    const search = extractSearch(urlOfIntersct);

    let queries = urlOfIntersct.split('&');
    queries = queries.filter(
      (query) =>
        !['limit', 'offset', 'order', 'search'].some((keyword) =>
          query.includes(keyword),
        ),
    );

    const filters: FilterAtrInterface[] = [
      ...FilterGenerator.getAttributes(className),
      ...FilterGenerator.getAttributes('SystemBaseEntityFull'),
    ];
    
    const ordenation = extractOrdenation(urlOfIntersct, filters);
    
    const filter: FilterData = {
      where: undefined,
      skip: undefined,
      take: undefined,
      relations: undefined,
      relationFilters: undefined,
    };

    // Extrai relações necessárias baseado nos filtros de relação usados
    const usedRelations = new Set<string>();
    
    if (queries.length > 0) {
      validateParams(queries, filters);

      Logger.debug(className, 'target-filter');
      Logger.debug(JSON.stringify(filters), 'target-filter');

      const { queryFilter, relationFilters } = MakeFilter(queries, filters);
      
      filter.where = queryFilter;
      filter.relationFilters = relationFilters;

      // Identifica quais relações estão sendo usadas nos filtros
      for (const relationFilter of relationFilters) {
        const relationName = relationFilter.relationPath.split('.')[0];
        usedRelations.add(relationName);
      }
    }

    if (usedRelations.size > 0) {
      filter.relations = Array.from(usedRelations);
    }

    if (skip !== undefined) filter['skip'] = skip;

    if (take !== undefined) filter['take'] = take;

    if (ordenation !== undefined) filter['ordenation'] = ordenation;

    if (search !== undefined) filter['search'] = search;

    return filter;
  },
);