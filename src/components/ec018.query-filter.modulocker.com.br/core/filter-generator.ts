import { FilterAtrInterface } from './filter-types';

export class FilterGenerator {
  static filters: Map<string, FilterAtrInterface[]> = new Map<
    string,
    FilterAtrInterface[]
  >();

  static addAttribute(entity: string, attribute: FilterAtrInterface): void {
    // Verifica se já existe um array para a entidade
    if (!FilterGenerator.filters.has(entity)) {
      FilterGenerator.filters.set(entity, []);
    }

    // Adiciona o atributo ao array correspondente à entidade
    FilterGenerator.filters.get(entity)?.push(attribute);
  }

  static getAttributes(entity: string): FilterAtrInterface[] {
    // Retorna os atributos da entidade, ou um array vazio se não houver atributos registrados
    return FilterGenerator.filters.get(entity) || [];
  }

  static getFilters(entity: string): FilterAtrInterface[] {
    return FilterGenerator.filters.get(entity) || [];
  }
}