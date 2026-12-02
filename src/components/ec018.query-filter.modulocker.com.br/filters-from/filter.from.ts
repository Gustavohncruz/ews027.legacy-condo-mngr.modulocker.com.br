import { HttpException } from '@nestjs/common';
import { FilterGenerator } from '../core/filter-generator';
import { serializeFilterInterface } from '../core/filter-types';
import { SystemBaseEntityFull } from '../entity/filter.entity';

export const generateFiltersAndOrdenations = <T>(
  model: T,
  isTenant: boolean = false,
): { filters: any[]; ordenations: any[] } => {
  let filters;
  if (isTenant === true)
    filters = [...FilterGenerator.getAttributes((model as any).name)];
  else
    filters = [
      ...FilterGenerator.getFilters((model as any).name),
      ...FilterGenerator.getFilters(SystemBaseEntityFull.name),
    ];

  if (!filters || filters.length === 0) {
    throw new HttpException('Sem registros', 204);
  }

  const results = filters.map((filter) => serializeFilterInterface(filter));
  return {
    filters: results,
    ordenations: [],
  };
};