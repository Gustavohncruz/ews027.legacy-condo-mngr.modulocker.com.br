import { IBaseEntity } from "../baseEntity/iBaseEntity";
import { IModulockerBox } from "./modulocker-box.interface";

export interface IModulockerModule extends IBaseEntity {
    /**
     * código do armário
     */
    code?: string;
    /**
     * descrição 
     */
    description?: string;
    /**
     * indica se existe tablet no armario
     */
    isHmi?: boolean;
    /**
     * endereço do módulo
     */
    address?: number;
    /**
     * indica se o módulo está registrado
     */
    enrolled?: boolean;
    /**
     * boxes do módulo
     */
    boxes: IModulockerBox[];
    /**
     * template que originou a configuração
     */
    template?: IModulockerModule;
}