import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { MessagePattern } from "@nestjs/microservices";
import { Controller, Logger } from "@nestjs/common";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { ModuleService } from 'src/common/services/delphi/module/module.service';
import { ModuleInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/module/module-insert.interface";

@Controller()
export class BusModuleController {

    constructor(
        private readonly moduleService: ModuleService,
    ) { }
   
    @MessagePattern({ cmd: MessageBusServicesName.ews027_moduleInsert })
    async InsertModule(data: ModuleInsertInterface): Promise<MessageBusResponse> {
        Logger.debug(`Insert Module Payload -> ${JSON.stringify(data)}`);
        
        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Modulo criado"
        };

        try {

            const modulocker = await this.moduleService.insertModule(data);
            response.payload = modulocker;

            Logger.debug(`Insert Module Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Insert Module Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Modulocker'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_moduleDelete })
    async DeleteModule(uuidUnidadeLogica: string): Promise<MessageBusResponse> {
        Logger.debug(`Delete Module Payload -> uuidUnidadeLogica: ${uuidUnidadeLogica}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.moduleService.deleteModule(uuidUnidadeLogica);

            Logger.debug(`Delete Module Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Delete Modulocker Error -> uuidUnidadeLogica: ${uuidUnidadeLogica} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Module'
            return response;
        }
    }
}