import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { IDeliveryCreate, IDeliveryCreated, IDeliveryStepCreate, IDeliveryStepCreated } from "src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusDeliveryService {

    constructor(
        @Inject(MessageBusClients.busEws006Client)
        private readonly client: ClientProxy
    ) { }

    /**
     * @brief envia a requisição para a criação de uma nova transação
     * @param serialNumber 
     * @param delivery 
     */
    async create(serialNumber: string, delivery: IDeliveryCreate): Promise<IDeliveryCreated> {

        try {

            delivery.mlSn = serialNumber;

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.deliveryCreate },
                    delivery
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao criar a transação via message bus  -> ` + JSON.stringify(error));
        }

        return undefined;
    }

    /**
     * @brief envia a requisição para adicionar um step na delivery
     * @param data
     */
    async addStep(data: IDeliveryStepCreate): Promise<IDeliveryStepCreated> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.deliveryStep },
                    data
                ).pipe(timeout(10000))
            );

            return response;

        } catch (error) {

            Logger.error(`Falha ao adicionar step via message bus -> ` + JSON.stringify(error));
        }

        return undefined;
    }
}