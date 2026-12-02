// decorator.ts
import { Logger, SetMetadata } from '@nestjs/common';
import { FilterAtrInterface } from './filter-types';
import { FilterGenerator } from './filter-generator';

export const FilterAttribute = (data: FilterAtrInterface): any => {
  return (target: any, propertyKey: string) => {
    const attributeName = data.name || propertyKey;
    Logger.debug('attribute name:' + attributeName, 'filter-attribute');

    // Adiciona o nome da propriedade real da entidade
    const filterData = {
      ...data,
      propertyKey: propertyKey
    };

    FilterGenerator.addAttribute(
      target.constructor.name,
      filterData,
    );
    SetMetadata(attributeName, filterData);
  };
};