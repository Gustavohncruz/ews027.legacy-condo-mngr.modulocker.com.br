import { HttpException, Get } from '@nestjs/common';
import { FilterDTO } from '../../ec004.filter.modulocker.com.br/filter.dto';
import { SystemBaseEntity } from 'src/components/ec001.base-entities.modulocker.com.br/baseEntity/baseEntity.entity';

/**
 * 
 */
export enum GetArgs {
    size='size',
    queries='queries'
}


/**
 * 
 * @param args 
 * @param filter 
 * @param list 
 * @param count 
 * @param queries 
 * @returns 
 */
export async function executeQuery(args:string, filter: FilterDTO, 
                                   list:(filter: FilterDTO)=>Promise<SystemBaseEntity[]>,
                                   count:(filter: FilterDTO)=>Promise<number>,
                                   queries:()=>any[]): Promise<SystemBaseEntity[]|number|any> {

    if(typeof args !== 'undefined') {

        switch(args){
            case GetArgs.size:
                return await count(filter);
            case GetArgs.queries:
                return await queries();
            default:
                throw new HttpException('Opcao inválida',400);
        }
    }

    const result = await list(filter);
    if(!result || result.length<1)
      throw new HttpException('Sem registros',204);

    return result.map((res:SystemBaseEntity)=>res.serialize());
}