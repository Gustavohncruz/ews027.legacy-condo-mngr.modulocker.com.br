import { Inject, Injectable, Logger } from "@nestjs/common";
import { LegacyCondoFilter, LegacyCondoInfoInterface, LegacyCondoModulockerInfo } from "./types/legacy-condo.types";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { ModulockerAddressInfoInterface, RequestModulockerAddressInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/request-modulocker-address.interfaces";

@Injectable()
export class BusLegacyCondo {

    constructor(
        @Inject(MessageBusClients.busEws027Client)
        private readonly client: ClientProxy
    ) {}

    /**
     * @brief pesquisa por condomínios na base legada
     * @param data 
     */
    async getCondoInfo(data: LegacyCondoFilter): Promise<LegacyCondoInfoInterface[]> {
        
        try {

            const response :QueryFormaterInterface  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.condoLegacyInfo },
                    data,
                ).pipe(timeout(10000))
            );

            if(response && response?.info?.size > 0) {

                const condos: LegacyCondoInfoInterface[] = response.data.map((res)=>{

                    return {
                        id: res.id,
                        site: res.site,
                        description: res.description,
                        validityMinutes: res.validityMinutes
                    }
                });

                return condos;
            }
            
            return;

        } catch(err) {

            Logger.error(`Falha ao obter os dados dos condomínios ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as informações sobre os condomínios`);
        }
    } 

    
    /**
     * @brief retorna a quantidade de condomínios cadastrada no sistema
     */
    async getCondoSize(): Promise<number> {
        
        try {

            const response :number  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.condoLegacySize },
                    {}
                ).pipe(timeout(10000))
            );
           
            return response;

        } catch(error) {

            Logger.error(`Falha ao obter a quantidade de condomínios cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de condomínios cadastradas no sistema`);
        }
    }

    /**
     * @brief atualiza os dados de um condomínio no sistema
     * @param data 
     * @returns 
     */
    async updateCondo(data: LegacyCondoInfoInterface): Promise<LegacyCondoInfoInterface> {
            
        try {

            const response :LegacyCondoInfoInterface  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.condoLegacyUpdate },
                    data,
                ).pipe(timeout(10000))
            );
           
            return response;

        } catch(error) {

            Logger.error(`Falha ao obter a quantidade de condomínios cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de condomínios cadastradas no sistema`);
        }
    }

    /**
     * @brief lista os modulockers do cadastro legado
     * @param data 
     */
    async getModulockers(data: LegacyCondoFilter): Promise<LegacyCondoModulockerInfo[]> {
        
        try {

            const response :QueryFormaterInterface  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.modulockerInfo },
                    data,
                ).pipe(timeout(10000))
            );

            if(response && response?.info?.size > 0) {

                return response.data as any as LegacyCondoModulockerInfo[];
            }

        } catch(err) {

            Logger.error(`Falha ao obter os dados dos condomínios ` + JSON.stringify(err));
            throw new Error(`Falha ao obter as informações sobre os condomínios`);
        }
    }

    /**
     * @brief 
     * @returns 
     */
    async getModulockerSize(): Promise<number> {
        
        try {

            const response :number  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.modulockerSize },
                    {}
                ).pipe(timeout(10000))
            );
           
            return response;

        } catch(error) {

            Logger.error(`Falha ao obter a quantidade de modulockers cadastrada no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter as quantidade de modulockers cadastradas no sistema`);
        }        
    }

    /**
     * @brief atualiza os dados do teclado 
     * @param data 
     */
    async updateModulocker(data: LegacyCondoModulockerInfo): Promise<LegacyCondoModulockerInfo> {
            
        try {

            const response :LegacyCondoModulockerInfo  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.modulockerUpdate },
                    data,
                ).pipe(timeout(10000))
            );
           
            return response;

        } catch(error) {

            Logger.error(`Falha ao atualizar os dados do modulocker no sistema ` + JSON.stringify(error));
            throw new Error(`Falha atualizar os dados do modulocker no sistema`);
        }
    }

    async getAddressByCondo(data: RequestModulockerAddressInterface): Promise<ModulockerAddressInfoInterface> {

        try {

            const response :ModulockerAddressInfoInterface  = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.modulockerAddressByCondo },
                    data,
                ).pipe(timeout(10000))
            );
           
            return response;

        } catch(error) {

            Logger.error(`Falha ao obter o endereço do modulocker no sistema ` + JSON.stringify(error));
            throw new Error(`Falha ao obter o endereço do modulocker no sistema`);
        }
    }
}