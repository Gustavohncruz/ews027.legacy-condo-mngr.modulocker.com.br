import { InjectRedis } from "@nestjs-modules/ioredis";
import { Injectable } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import { Mutex } from "redis-semaphore";
import { SynchControlCommander } from "./synch-control-commander.abstract";
import Redis from "ioredis";

@Injectable()
export abstract class SynchControlService {

    private static mutex;
    private static semaphoreTimeout = 30000
    private static pageSize = 25;
    private static tick;

    constructor(
        @InjectRedis() 
        private readonly redisClient: Redis,     
        private readonly commander: SynchControlCommander,   
        tick: number = 10000,
    ) {
        
        SynchControlService.mutex = new Mutex(redisClient, 'lockingResource', {
            acquireTimeout: SynchControlService.semaphoreTimeout,
        })        

        SynchControlService.tick = tick;
    }

    /**
     * @brief notifica os modulocker com o novo objeto
     * @param modulockers 
     * @param value 
     */
    private async notify(modulockers: any[], value: any) {

        await Promise.all(
            modulockers.map(async(modulocker) => {

                const result = await this.commander.notify(modulocker,value);
                if(result) {
                    await this.commander.updateModulocker(modulocker);
                }
            })
        )
    }   

    /**
     *   @brief processa a lista de items que deve ser sincronizada
     */
    private async process() {

        const count = await this.commander.count();
        const pages = Math.ceil(count/SynchControlService.pageSize);

        for(let i=0;i<pages;i++) {

            const items = await this.commander.list(SynchControlService.pageSize*i,SynchControlService.pageSize);

            await Promise.all(

                items.map(async (item)=>{

                    this.notify(item.getModulockers(),item.getData);

                })                
            )
        }
    }

    /**
     * @brief tick para o sincronismo
     */
    @Interval(SynchControlService.tick)
    async handleTick() {

        const acquire = await SynchControlService.mutex.tryAcquire();

        if(acquire) {

            await this.process();
            await SynchControlService.mutex.release();
        }
    }    
}