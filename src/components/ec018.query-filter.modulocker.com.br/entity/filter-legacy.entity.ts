import {
  Index,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EntityLifeState } from './filter-entity.interface';
import { FilterAttribute } from '../core/filter-attribute.decorator';
import { FilterOperatorsDef } from '../core/filter-types';

export abstract class SystemBaseEntityLegacyFull {
  
  @FilterAttribute({
    name: 'id',
    operators: [FilterOperatorsDef.eq, FilterOperatorsDef.like, FilterOperatorsDef.in],
  })
  @Index()
  @Column({
    type: 'uniqueidentifier',
    nullable: false,
    unique: true,
    default: () => 'NEWID()',
  })
  id: string;

  @PrimaryGeneratedColumn({
    type: 'bigint',
  })
  idx: number;

  @FilterAttribute({
    name: 'createdAt',
    operators: [
      FilterOperatorsDef.eq,
      FilterOperatorsDef.between,
      FilterOperatorsDef.lte,
      FilterOperatorsDef.gte,
    ],
  })
  @CreateDateColumn({
    type: 'datetimeoffset',
  })
  createdAt: Date;

  @FilterAttribute({
    name: 'updatedAt',
    operators: [
      FilterOperatorsDef.eq,
      FilterOperatorsDef.between,
      FilterOperatorsDef.lte,
      FilterOperatorsDef.gte,
    ],
  })
  @UpdateDateColumn({
    type: 'datetimeoffset',
  })
  updatedAt: Date;

  @FilterAttribute({
    name: 'state',
    operators: [FilterOperatorsDef.eq, FilterOperatorsDef.in],
    enumValues: ['active', 'inactive', 'toDeleteLater', 'locked'],
  })
  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
    default: EntityLifeState.active,
  })
  state: EntityLifeState;

  /**
   * @brief faz a serialização do objeto para exibição na tela
   * Serializa recursivamente objetos que herdam de SystemBaseEntityFull
   * @returns 
   */
  serialize() {
    let item = {...this};//copia aqui
    item['state'] = EntityLifeState[this.state] as any
    delete item['idx'];
                
    const keys = Object.keys(item);
    for(const key of keys) {
        if(item[key] === null) {
          delete item[key];
        } else if(item[key] instanceof SystemBaseEntityLegacyFull) {
          // Serializa recursivamente objetos que herdam de SystemBaseEntityLegacyFull
          item[key] = item[key].serialize();
        } else if(Array.isArray(item[key])) {
          // Serializa arrays que podem conter objetos SystemBaseEntityLegacyFull
          item[key] = item[key].map(arrayItem => {
            if(arrayItem instanceof SystemBaseEntityLegacyFull) {
              return arrayItem.serialize();
            }
            return arrayItem;
          });
        } else if(typeof item[key] === 'object' && item[key] !== null) {
          // Verifica objetos aninhados que podem ser SystemBaseEntityLegacyFull
          if(item[key] instanceof SystemBaseEntityLegacyFull) {
            item[key] = item[key].serialize();
          }
        }
    }

    return item;
  }
}