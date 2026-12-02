import { QueueNames, rpcQueueSetting } from "src/common/constants/queues";
import { RabbitPayload, RabbitRPC } from "@golevelup/nestjs-rabbitmq";
import { Injectable, Logger } from "@nestjs/common";
import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { LegacyModulockerRequestDTO, ListLegacyModulockerRequestDTO } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";

@Injectable()
export class LegacyModulockerListenerService {

    constructor(
        private readonly legacyModulocker: ModulockerService,
    ) {}

    /**
     * @brief Pesquisa um modulocker pelo seu serial number
     * @param payload 
     * @returns 
     */
    @RabbitRPC({
        exchange: QueueNames.legacyModulockerGetSettingExchange,
        routingKey: QueueNames.legacyModulockerGetSettingRoutingKey,
        queue: QueueNames.legacyModulockerGetSettingRoutingKey,
        allowNonJsonMessages: false,
        connection: 'broker-services',
        queueOptions: rpcQueueSetting,
        createQueueIfNotExists: true        
    })
    async handleGetSetting(@RabbitPayload() payload: LegacyModulockerRequestDTO) {

        try {

            return await this.legacyModulocker.findBySerialNumber(payload.serialNumber);

        } catch(err) {

            const errorMessage = err instanceof Error ? err.message : JSON.stringify(err); 
            Logger.error(`Get Modulocker Error -> ${errorMessage}`);
        }
    }

    @RabbitRPC({
        exchange: QueueNames.legacyModulockerExchange,
        routingKey: QueueNames.listLegacyModulockerRoutingKey,
        queue: QueueNames.listLegacyModulockerQueue,
        allowNonJsonMessages: false,
        connection: 'broker-services',
        queueOptions: rpcQueueSetting,
        createQueueIfNotExists: true
    })
    async handleGetModulockers(@RabbitPayload() payload: ListLegacyModulockerRequestDTO) {
        try {

            return await this.legacyModulocker.listBySerialNumbers(payload);

        } catch(err) {

            Logger.debug('Error -> ' + JSON.stringify(err, undefined, 2), 'handleGetModulockers');
        }
    }
}