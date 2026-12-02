import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { Inject, Injectable, Logger } from "@nestjs/common";
import { firstValueFrom, timeout } from "rxjs";
import { DraftSettingsLegacy } from "src/components/ec010.types.modulocker.com.br/draft-settings/draft-settings";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class BusLegacyDraftsettings {

       constructor(
            @Inject(MessageBusClients.busClient)
            private readonly client: ClientProxy
        ) { }
    
        /**
         * @brief cria um novo administrador no cadastro de usuários do sistema
         * @param data 
         * @returns 
         */
        async update(serialNumber: string, settings: any): Promise<boolean> {
            
            try {
    
                const request: DraftSettingsLegacy = {
                    serialNumber: serialNumber,
                    settings: {
                        ...settings
                    }
                }

                const response = await firstValueFrom(
                    this.client.send(
                        { cmd: MessageBusServicesName.updateOnLegay },
                        request
                    ).pipe(timeout(10000))
                );
    
                if(response?.status === 200) return true;
    
            } catch (error) {
    
                Logger.error(`Falha ao atualizar os draftsettings de um modulocker legado -> ` + JSON.stringify(error));
            }

            return false;
        }

        /**
         * @deprecated ⚠️ **Este método NÃO lê: ele escreve.**
         *
         * Publica em `updateOnLegay` (`update-ml-draftsettings`), e o handler
         * correspondente no `ews005` chama `requestWriteDraftSettings` — grava
         * no armário físico. O payload também vai no formato errado (`{request}`
         * em vez do objeto direto que o handler espera).
         *
         * Não tem chamador hoje. Mantido apenas para não alterar assinatura
         * pública num PR de correção; **use `BusDraftSettingsService.read()`**,
         * que publica em `readFromLegacy` e só consulta.
         *
         * @param serialNumber
         */
        async read(serialNumber: string): Promise<DraftSettingsLegacy> {
            
            try {
    
                const request: DraftSettingsLegacy = {
                    serialNumber: serialNumber,
                }

                const response = await firstValueFrom(
                    this.client.send(
                        { cmd: MessageBusServicesName.updateOnLegay },
                        {request}
                    ).pipe(timeout(10000))
                );
    
                if(response?.status === 200) {
                    return {
                        serialNumber: serialNumber,
                        settings: response?.data ?? undefined
                    }
                }
    
            } catch (error) {
    
                Logger.error(`Falha ao listas os draftsettings de um modulocker legado -> ` + JSON.stringify(error));
            }

            return;
        }
}