import { FilterDTO } from "src/components/ec004.filter.modulocker.com.br/filter.dto";
import { Equal, MoreThanOrEqual, LessThanOrEqual, ILike, Between, In } from "typeorm";
import { EntityLifeState } from '../ec010.types.modulocker.com.br/baseEntity/iBaseEntity';
import { AccountTypes } from "../ec010.types.modulocker.com.br/account/account-types.enum";
import { Logger } from '@nestjs/common';

/**
 * 
 */
export enum FilterOperators {
    EQUAL = 'eq',
    LTE = 'lte',
    GTE = 'gte',
    LIKE = 'like',
    NOT_EQUAL = 'neq',
    REL = 'rel',
    BETWEEN = 'bet',
    IN = 'in',
    SEARCH = 'search'
}

/**
 * 
 */
export enum FilterType{
    STRING = 'string',
    DATE = 'date',
    BOOLEAN = 'boolean',
    ENUM = 'enum',
    NUMBER = 'number'
}

/**
 * 
 */
export class FilterArg {
    attribute: string;
    operator: FilterOperators;
    value: string;
    type: any;
    isRelation: boolean;
    entityRelation?: any;
    isSearch: boolean;
    searchAttributes: string[];
    enumTransform?: any;
}

export interface UrlSubFilter {
    path: string;
    showAttribute: string;
    useAttribute: string;
}

/**
 * 
 */
export class FilterPair {
    isLink?: boolean;
    show?: boolean;
    subFilterSettings?: UrlSubFilter;
    isRelation?: boolean;
    entityRelation?: any;    
    attribute?: string;
    alias?: string;
    label?: string;
    type?: FilterType
    enum?: any;    
    enumLabels?: any;
    enumTransform?: any;
    operators?: FilterOperators[];
    isSearch?: boolean;
    searchAttributes?: string[];  
    hide?: boolean;
}

/**
 * 
 */
export enum Ordenation {
    asc = 'asc',
    desc = 'desc'
}

/**
 * 
 */
export class OrderPair {
    attribute: string
    label: string
    ordenation: Ordenation;
}

/**
 * 
 */
export interface FilterQuery {
    attribute: string;
    label: string;
    operators: FilterOperators[];
    type: string;
    enumValues: string[];
}

/**
 * 
 */
export interface FilterSettings {
    orders: OrderPair[];
    filters: FilterQuery[];
}

export interface FilterExporReplaceEnum {
    enum: any;
    enumValue: any;
    label: string;
}

export interface FilterExportColumn {
    attribute: string;
    header?: string;
    default?: string;    
    replaceEnum?: FilterExporReplaceEnum[];
    expand?: boolean;
    remap?: string;
    scale?: number;
    excelFormat?: string;
}

/**
 * 
 */
export abstract class FilterModel {
    protected url_args:string[];
    protected limit:number;
    protected offset:number;
    protected order: any;

    /**
     * 
     * @param url_args 
     * @param limit 
     * @param offset 
     * @param order 
     */
    constructor(url_args:string[]=undefined, limit:number=undefined, offset:number=undefined, order:any = undefined){
        this.url_args = url_args;
        this.limit = limit;
        this.offset = offset;
        this.order = order
    }

    /**
     * @brief 
     */
    protected decoded_args:FilterArg[] = [];

    /**
     * @brief
     */
    abstract getClass(): string;

    /**
     * @brief
     */
    getColumnsToExport(): FilterExportColumn[] {

        throw new Error('Classe abstrata');
    }

    getWorksheetName(): string {

        throw new Error('Classe abstrata');
    }

    /**
     * @brief
     */
    getFilters(type: AccountTypes = undefined): FilterPair[] {

        throw new Error('Classe abstrata');
    }

    /**
     * @brief
     */
    getOrders(type: AccountTypes = undefined): OrderPair[] {

        throw new Error('Classe abstrata');        
    }

    /**
     * @brief
     * @returns 
     */
    getFilterQuery(type: AccountTypes = undefined):FilterSettings {

        let filters = this.getFilters(type);
        let result: FilterQuery[] = filters.map((filter)=> {
            if(!filter?.hide)
                return {
                    attribute: filter.alias, // Aqui é o alias e não o attribute!!!
                    label: filter.label,
                    operators: !filter.isSearch?filter.operators:'search',
                    type: filter.type??FilterType.STRING,
                    enumValues: filter?.enum?Object.keys(filter.enum).map(key => filter.enum[key]).filter(value => typeof value === 'string' && value.length>1) as string[]:undefined,
                    enumLabels: filter?.enumLabels?Object.keys(filter.enumLabels).map(key => filter.enumLabels[key]).filter(value => typeof value === 'string' && value.length>1) as string[]:undefined,
                    isLink: filter?.isLink ?? undefined,
                    subFilterSettings: filter?.subFilterSettings ?? undefined,
                } as FilterQuery;
        })

        return {
            orders: this.getOrders(type),
            filters: result.filter((res)=>res!=null),
        }
    }    
    

    /**
     * @brief converte uma string em operador de filtro
     * @param operator 
     * @returns 
     */
    private strToFilterOperators(operator:string):FilterOperators {

        switch(operator) {
            case 'eq': return FilterOperators.EQUAL;
            case 'lte': return FilterOperators.LTE;
            case 'gte': return FilterOperators.GTE;
            case 'like': return FilterOperators.LIKE;
            case 'neq': return FilterOperators.NOT_EQUAL;
            case 'rel': return FilterOperators.REL;
            case 'bet': return FilterOperators.BETWEEN;
            case 'in': return FilterOperators.IN;
        }

        throw new Error("Operador inválido");
    }

    /**
     * @brief extrai os parametros da url
     * @param url 
     * @returns 
     */
    private extract_url_args(url:string):{attribute:string,operator:FilterOperators,value:string} {
        url = decodeURI(url)
        let extracted = url.split('[');
        let attribute = extracted[0];
        let operator = extracted[1]?.split(']')[0];
        let vl = url?.split(']=')[1];

        if(attribute?.indexOf('limit')>=0 || attribute?.indexOf('offset')>=0 || attribute?.indexOf('order')>=0) return;

        if(attribute?.indexOf('search')>=0) {
            const vla = decodeURIComponent(url.split('=')[1]).normalize('NFD').replace(/[\u0300-\u036f]/g, "").trim();
            return {
                attribute:'isSearch',
                operator: FilterOperators.SEARCH,
                value: vla
            }
        }

        if(!attribute || !operator || !vl)
          throw new Error("Filtro inválido");

        return {
            attribute: attribute.toLocaleLowerCase(),
            operator: this.strToFilterOperators(operator.toLocaleLowerCase()),
            value: vl
        }
    }

    /**
     * @brief verifica se o filtro é válido
     * @param url_filter 
     */
    private check_single_filter(url_filter: string, account: AccountTypes): boolean {
        const filters = this.getFilters(account);
        const pre_load = this.extract_url_args(url_filter);
        if(!pre_load) 
            return true;
        let {attribute,operator,value} = {...pre_load};

        for(const filter of filters) {
                 
            if(attribute.toLowerCase() === filter.alias.toLowerCase() || (operator === FilterOperators.SEARCH) && filter.isSearch) {

                if (filter.enum) {
                    var mappedValues = value.split(',').map((state) => {
                        return filter.enum[state];
                    });
                    value = mappedValues.join(',');
                }

                this.decoded_args.push({
                    attribute: filter.attribute,
                    operator,
                    value,
                    type: filter.enum,
                    isRelation: filter.isRelation?filter.isRelation:false,
                    entityRelation: filter.entityRelation?filter.entityRelation:undefined,
                    isSearch: filter.isSearch??false,
                    searchAttributes: filter.searchAttributes??[],
                    enumTransform: filter.enumTransform ?? undefined
                })

                if(filter.isSearch)
                  return true;
             
                for(const attr_op of filter.operators)
                  if(attr_op === operator)
                    return true;
            }
            
        }

        return false;
    }

    /**
     * @brief verifica se os parâmetros informados estão de acordo
     *        com a definição do filtro 
     * @returns 
     */
    public validate_filter(account: AccountTypes):boolean {

        for(const arg of this.url_args) 
            if(!this.check_single_filter(arg, account))
              return false;        

        return true;
    }

    /**
     * @brief cria os filtros com base nos parametros de url
     * @param url_args 
     */
     public makeFilter():FilterDTO {
        let requestByState: boolean = false;
        let res:FilterDTO = new FilterDTO();
        res.offset = this.offset;
        res.limit = this.limit;
        res.order = this.order
        let where = {};
        let operators = new Map<FilterOperators,any>([
            [FilterOperators.EQUAL,Equal],
            [FilterOperators.GTE,MoreThanOrEqual],
            [FilterOperators.LTE,LessThanOrEqual],
            [FilterOperators.LIKE,ILike],        
            [FilterOperators.BETWEEN,Between],
            [FilterOperators.IN,In]
        ]);

        let search = [];
        let searchValue = undefined;
            
        for(const filter of this.decoded_args) {            

            if(filter.attribute === 'state')
                requestByState = true;

            if(filter.isRelation) {

                where = this.setWhereRelation(where, filter, operators)

            } else if(filter.isSearch) {
                
                search = filter.searchAttributes;
                searchValue = filter.value;

            } else {

                this.setWhere(where, filter, operators)
            }

        }

        if(!requestByState) where['state'] = EntityLifeState.active
        
        if(search.length<1) {

          res['where'] = where

        }
        else {

            let tmpWhere = [];

            for(const sear of search) {
                let tmp = {};
                Object.assign(tmp,where);
                tmp[sear] = ILike(`%${searchValue}%`);
                tmpWhere.push(tmp);
            }

            res['where'] = tmpWhere;
        }
                
        return res;
    }

    /**
     * @brief
     * @param where 
     * @param filter 
     * @param operators 
     */
    private setWhereRelation(where: any, filter: FilterArg, operators: Map<FilterOperators,any>) {    

        let value;
        
        switch(filter.operator) {
            case FilterOperators.EQUAL:
                if (typeof filter.value === 'string') {
                    value = `${filter.value.replaceAll('%20', ' ')}`
                } else {
                    value = filter.value
                }
                break;
            case FilterOperators.LIKE: 
                value = `%${filter.value.replaceAll('%20', ' ')}%`
                break;
            case FilterOperators.IN:
                value = filter.value.split(',')
                break;
            default:
                throw new Error('FiltroPair com operador inválido')
        }

        const relationsEntities = (filter.entityRelation as string).split('.');
        if(!relationsEntities || relationsEntities.length<1)
          throw new Error('Relations inválido');        

          const currentWhere: any = {}
        
        for(let i=relationsEntities.length-1; i>=0; i--) {
            let obj = {};
            Object.assign(obj,currentWhere);
            currentWhere[relationsEntities[i]] = {};            

            if(i==relationsEntities.length-1){
                currentWhere[relationsEntities[i]][filter.attribute] = {};
                currentWhere[relationsEntities[i]][filter.attribute] =  operators.get(filter.operator)(value);
            }
            else{
                currentWhere[relationsEntities[i]] = obj;
               delete currentWhere[relationsEntities[i+1]];
            }
        }
        
        return this.mergeObjects(where, currentWhere);
    }

    private mergeObjects(obj1, obj2) {
        const merged = { ...obj1 };
      
        for (const key in obj2) {
          if (merged.hasOwnProperty(key) && typeof merged[key] === 'object' && !Array.isArray(merged[key])) {
            merged[key] = this.mergeObjects(merged[key], obj2[key]);
          } else {
            merged[key] = obj2[key];
          }
        }

        return merged;
      }

    private transformValueToEnum(enumName: any, value:any, operator:FilterOperators): any {

        switch(operator) {
            case FilterOperators.LIKE:
            case FilterOperators.EQUAL:
                return enumName[value];
            case FilterOperators.BETWEEN:
            case FilterOperators.IN:                
                let values = value.split(',');
                let result = '';                   
                values.map((val,index)=>result+=`${enumName[val]}${index===values.length-1?',':''}`);             
                return result;
        }

        return value;
    }   

    /**
     * @brief
     * @param where 
     * @param filter 
     * @param operators 
     */
    private setWhere(where: any, filter: FilterArg, operators: Map<FilterOperators,any>) {
        let value;         

        switch(filter.operator){                        
            case FilterOperators.LIKE: 
                value = `%${filter.value.replaceAll('%20', ' ')}%`;
                where[filter.attribute] = operators.get(filter.operator)(value);            
                break;
            case FilterOperators.BETWEEN:
                const dates = filter.value.split(',')
                const start = new Date(dates[0])
                const finish = new Date(dates[1]);
                where[filter.attribute] = operators.get(filter.operator)(start,finish);            
                break;
            case FilterOperators.IN:
                if(filter.value.at(filter.value.length-1)===','){
                  filter.value = filter.value.substring(0,filter.value.length-1);
                }
                let ids = filter.value.trim().split(',')
                if(filter.enumTransform) {
                    ids = ids.map((id)=>filter.enumTransform[id]);
                }
                where[filter.attribute] = operators.get(filter.operator)(ids)
                break;
            default: 
                value = filter.value;                
                if(filter.enumTransform)
                  value = filter.enumTransform[value];
                where[filter.attribute] = operators.get(filter.operator)(value);            
                break;
        }
    }
}
