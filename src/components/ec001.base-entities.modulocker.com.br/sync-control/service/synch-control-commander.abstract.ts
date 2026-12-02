import { Injectable } from "@nestjs/common";
import { SynchControllModel } from "../../entity/sync-control.entity";

@Injectable()
export abstract class SynchControlCommander {

    /**
     * @brief retorna a quantidade de itens para ser sincronizados
     */
    abstract count():number;

    /**
     * @brief pega a lita de dados para ser sincronizados
     * @param offset 
     * @param limit 
     */
    abstract list(offset:number, limit:number): SynchControllModel[];

    /**
     * @brief Atualiza os dados de um sincronizável 
     * @param entity 
     */
    abstract update(entity: SynchControllModel): SynchControllModel;

    /**
     * 
     * @param entity 
     */
    abstract notify(entity: any,value:any): boolean;


    abstract updateModulocker(modulocker: any): any;
}