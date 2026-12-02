import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    ModemFindBySerialRequestInterface,
    ModemFindBySerialResultInterface
} from "src/components/ec010.types.modulocker.com.br/modem/modem-find.interface";

/** Consulta de inventario: o ews045 e' o dono do cadastro do modem. */
@Injectable()
export class BusModemService {

    private readonly logger = new Logger(BusModemService.name);

    constructor(
        @Inject(MessageBusClients.busEws045Client)
        private readonly client: ClientProxy
    ) { }

    async findBySerial(data: ModemFindBySerialRequestInterface): Promise<ModemFindBySerialResultInterface> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews045_modemFindBySerial },
                    data
                ).pipe(timeout(10000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            this.logger.error(`Falha ao buscar modem por serie -> ${JSON.stringify(error)}`);
            return undefined;
        }
    }
}
