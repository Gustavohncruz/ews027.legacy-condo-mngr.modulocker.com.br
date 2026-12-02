import { SetMetadata } from '@nestjs/common';

export enum SearchColumnType {
  TEXT = 'text',          // Para strings - busca com ILIKE
  NUMERIC = 'numeric',    // Para números - converte texto para número e busca exata
  ENUM = 'enum',          // Para enums - busca pelo valor do enum
  RELATION = 'relation',  // Para relações - busca em campo específico da relação
  DATE = 'date'           // Para datas - tenta converter texto para data
}

export interface SearchableColumn {
  /**
   * Nome da coluna no banco de dados
   */
  name: string;
  
  /**
   * Tipo da coluna para determinar estratégia de busca
   */
  type: SearchColumnType;
  
  /**
   * Para relações: nome da relação e campo a ser pesquisado
   * Exemplo: { relation: 'user', field: 'name' }
   */
  relationConfig?: {
    relation: string;
    field: string;
  };
  
  /**
   * Para enums: objeto do enum para validação
   */
  enumObject?: any;
}

export const SEARCHABLE_METADATA_KEY = 'searchable_columns';

/**
 * Decorator para marcar uma entidade como pesquisável
 * Define quais colunas serão testadas na busca estilo Google
 * 
 * @param columns Array de colunas pesquisáveis
 */
export function Searchable(columns: SearchableColumn[]): ClassDecorator {
  return SetMetadata(SEARCHABLE_METADATA_KEY, columns);
}

/**
 * Utilitário para obter colunas pesquisáveis de uma entidade
 */
export function getSearchableColumns(target: any): SearchableColumn[] | undefined {
  return Reflect.getMetadata(SEARCHABLE_METADATA_KEY, target);
}