import { Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';

@Injectable()
export class MemoryStorage {

    constructor(
        @InjectRedis()
        private readonly redis: Redis,
    ) {}

    /**
     *  @brief 
     *  @param key 
     *  @param value 
     *  @param seconds 
     */
    public async set(key:string,value:any,seconds:number=0): Promise<void> {

        await this.redis.set(key,JSON.stringify(value));
        
        if (seconds !== 0)
            await this.redis.expire(key,seconds);
    }   

    /**
     *  @brief 
     *  @param key 
     *  @returns 
     */
    public async get(key:string): Promise<any> {

        return JSON.parse(await this.redis.get(key));
    }

    /**
     *  @brief  
     *  @param key 
     *  @returns 
     */
    public async del(key:string): Promise<boolean> {
        
        const count = await this.redis.del(key);
        return count>0;
    }

    /**
     * @brief retorna as chaves que atendam a um padrão
     * @param pattern 
     * @returns 
     */
    public async keys(pattern: string = undefined):Promise<string[]>{

        return await this.redis.keys(pattern?`${pattern}*`:'*');
    }

    /**
     * @brief retorna os registros que tenha um padrão de chave
     * @param pattern 
     * @returns 
     */
    public async getByKeys(pattern: string = undefined):Promise<any[]>{

        const items = await this.redis.keys(pattern?`${pattern}*`:'*');
        
        if(!items || items.length<0)
          return;

        let itemsData = [];

        for(const item of items){
            let it = await this.get(item);
            itemsData.push(it);
        }

        if(!itemsData || itemsData.length<0)
          return;

        return itemsData;
    }    
}