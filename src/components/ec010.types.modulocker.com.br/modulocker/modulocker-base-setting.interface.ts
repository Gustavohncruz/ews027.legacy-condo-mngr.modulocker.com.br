import { IModulockerSettingType } from "../settings/modulocker-setting.interface";

export interface IModulockerBaseSettingValue {
   /**
     * nome da configuração
     */
   key: string;
   
   /**
    * valor inicial da configuração
    */
   value: any;
   /**
    *  tipo da valor da configuração
    */    
   type: IModulockerSettingType;
}