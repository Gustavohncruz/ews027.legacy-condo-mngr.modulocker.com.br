import { Controller, Logger } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { CondoInsertDTO, CondoUpdateDTO } from "src/common/controllers/condo/types/condo-update.dto";
import { CondoLegacyService } from "src/common/services/delphi/condo/condo-legacy.service";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { LegacyCondoFilter, LegacyCondoInfoInterface } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";

@Controller()
export class BusCondoController {

    constructor(
        private readonly condoService: CondoLegacyService,
    ) { }

    /**
     * @brief Lista as informações dos condomínios do sistema
     * @param data 
     * @returns 
     */
    @MessagePattern({ cmd: MessageBusServicesName.condoLegacyInfo })
    async handleGetCondoInfo(data: LegacyCondoFilter): Promise<QueryFormaterInterface> {

        try {

            const condos = await this.condoService.list({
                where: data.where,
                skip: data.offset,
                take: data.limit,
            });

            return condos;


        } catch (error) { }
    }

    /**
     * @brief Lista a quantidade de itens que atende ao filtro
     * @param data 
     * @returns 
     */
    @MessagePattern({ cmd: MessageBusServicesName.condoLegacySize })
    async handleGetCondoSize(data: LegacyCondoFilter): Promise<number> {

        try {

            const size = await this.condoService.count({
                where: data.where,
                skip: data.offset,
                take: data.limit,
            })

            return size;


        } catch (error) { }
    }



    /**
     * @brief atualiza os dados do condomínio
     * @param data 
     * @returns 
     */
    @MessagePattern({ cmd: MessageBusServicesName.condoLegacyUpdate })
    async handleUpdateCondo(data: LegacyCondoInfoInterface): Promise<LegacyCondoInfoInterface> {

        try {

            const condo = await this.condoService.updateCondoInfo({
                id: data.id,
                description: data.description,
            });
            return condo;


        } catch (error) { }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_condoCreate })
    async handleCreate(dto: CondoInsertDTO): Promise<MessageBusResponse> {
        Logger.debug(`Insert Condomínio Payload -> ${JSON.stringify(dto)}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Condomínio criado"
        };

        try {

            const condo = await this.condoService.insertCondoInfo(dto);
            response.payload = condo;

            Logger.debug(`Insert Condomínio Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Insert Condomínio Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Condomínio'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_condoDelete })
    async DeleteCondo(uuidInstall: string): Promise<MessageBusResponse> {
        Logger.debug(`Delete Condomínio Payload -> uuidInstall: ${uuidInstall}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.condoService.deleteCondo(uuidInstall);

            Logger.debug(`Delete Condomínio Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Delete Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Condomínio'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_condoUpdate })
    async handleEdit(dto: CondoUpdateDTO): Promise<MessageBusResponse> {
        Logger.debug(`Update Condomínio Payload -> ${JSON.stringify(dto)}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            const condo = await this.condoService.updateCondo(dto);
            response.payload = condo;

            Logger.debug(`Update Condomínio Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Update Condomínio Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Condomínio'
            return response;
        }
    }

    /**
     * Importa um condomínio do Delphi.
     *
     * **Pattern corrigido: `ews027_condoImport`, não `ews027_condoUpdate`.**
     * Os dois handlers deste controller declaravam o mesmo `cmd`, e no registro
     * do Nest o segundo sobrescreve o primeiro — o `handleEdit` acima ficava
     * **inalcançável**.
     *
     * A constante certa já existia e não foi inventada aqui: o `ec016` publica
     * `ews027_condoImport` (`bus-condo-import`) desde a reconciliação da
     * `feat/import-user`, e os dois controllers irmãos deste serviço já a usam
     * corretamente — `modulocker.controller.ts` com `ews027_modulockerImport` e
     * `user.controller.ts` com `ews027_userImport`. Só o de condomínio ficou
     * para trás.
     */
    @MessagePattern({ cmd: MessageBusServicesName.ews027_condoImport })
    async importCondo(uuidInstall: string): Promise<MessageBusResponse> {
        Logger.debug(`Importar Condomínio Payload -> uuidInstall: ${uuidInstall}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.condoService.importCondo(uuidInstall);

            Logger.debug(`Importar Condomínio Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Importar Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Condomínio'
            return response;
        }
    }
    
}