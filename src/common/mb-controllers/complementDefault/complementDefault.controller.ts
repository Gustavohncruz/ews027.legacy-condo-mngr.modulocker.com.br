import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { MessagePattern } from "@nestjs/microservices";
import { Controller, Logger } from "@nestjs/common";
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { ComplementDefaultService } from 'src/common/services/delphi/complementDefault/complementDefault.service';
import { ComplementDefaultInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault-insert.interface";

@Controller()
export class BusComplementDefaultController {

    constructor(
        private readonly complementDefaultService: ComplementDefaultService,
    ) { }    
    
    @MessagePattern({ cmd: MessageBusServicesName.ews027_complementDefaultModulockerInsert })
    async InsertComplementDefaultModulocker(data: ComplementDefaultInsertInterface): Promise<MessageBusResponse> {
        Logger.debug(`Insert Complement Defaul Payload -> ${JSON.stringify(data)}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Complemento padrão criado"
        };

        try {

            const modulocker = await this.complementDefaultService.upsertComplementDefaultModulocker(data);
            response.payload = modulocker;

            Logger.debug(`Insert Complement Defaul Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Insert Complement Defaul Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Complement Defaul'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_complementDefaultModulockerDelete })
    async deleteComplementDefaultModulocker(uuidMcm: string): Promise<MessageBusResponse> {
        Logger.debug(`Delete Complement Default Payload -> uuidMcm: ${uuidMcm}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.complementDefaultService.deleteComplementDefaultModulocker(uuidMcm);

            Logger.debug(`Delete Complement Default Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Delete Modulocker Error -> uuidMcm: ${uuidMcm} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Modulocker'
            return response;
        }
    }
}