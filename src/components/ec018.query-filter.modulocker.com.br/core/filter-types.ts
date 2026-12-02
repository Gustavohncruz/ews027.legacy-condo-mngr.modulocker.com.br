export enum FilterOperatorsDef {
  eq,
  like,
  in,
  between,
  gte,
  lte,
}

export enum OrdenationMode {
  asc = 0,
  desc,
}

export interface FilterAtrInterface {
  class?: string;
  attribute?: string;
  name: string;
  propertyKey?: string;
  operators: FilterOperatorsDef[];
  enumValues?: string[];
  relationPath?: string;
  isRelation?: boolean;
}

export const serializeFilterInterface = (filter: FilterAtrInterface) => {
  return {
    name: filter.name ?? undefined,
    operators: filter.operators.map((operator) => FilterOperatorsDef[operator]),
    enumValues: filter.enumValues ?? undefined,
  };
};

export interface OrdenationInterface {
  attribute: string;
  mode: OrdenationMode;
}

export interface FilterInterface {
  name: string;
  limit?: number;
  offset?: number;
}