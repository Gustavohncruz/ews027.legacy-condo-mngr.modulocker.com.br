import { Logger, SetMetadata } from '@nestjs/common';
import { FilterAtrInterface, FilterOperatorsDef } from './filter-types';
import { FilterGenerator } from './filter-generator';

export interface FilterRelationInterface {
  alias: string;
  relationPath: string;
  operators: FilterOperatorsDef[];
  enumValues?: string[];
}

export const FilterRelation = (data: FilterRelationInterface): any => {
  return (target: any, propertyKey: string) => {
    Logger.debug('relation alias:' + data.alias, 'filter-relation');
    Logger.debug('relation path:' + data.relationPath, 'filter-relation');

    const relationFilter: FilterAtrInterface = {
      name: data.alias,
      operators: data.operators,
      enumValues: data.enumValues,
      relationPath: data.relationPath,
      isRelation: true,
    };

    FilterGenerator.addAttribute(
      target.constructor.prototype.constructor.name,
      relationFilter,
    );
    
    SetMetadata(data.alias, relationFilter);
  };
};