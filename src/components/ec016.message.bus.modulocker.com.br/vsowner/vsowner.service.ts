import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../message-bus-services";
import { IVsOwner, IVsOwnerCreate, IVsOwnerUpdate } from "src/components/ec010.types.modulocker.com.br/vsowner/vsowner.interface";
import { FilterDTO } from "src/components/ec004.filter.modulocker.com.br/filter.dto";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusVsOwer {

    constructor(
        @Inject(MessageBusClients.busUserClient)
        private readonly client: ClientProxy
    ) {}

    async create(info: IVsOwnerCreate): Promise<any> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.createVolstationOwnerAccount },
                    info,
                ).pipe(timeout(10000))
            );

            return response;
        } catch (error) {
            Logger.error(`Falha ao criar conta VoltStation -> ` + JSON.stringify(info));
            throw new Error(`Falha ao criar conta VoltStation`);
        }
    }

    async update(info: IVsOwnerUpdate): Promise<any> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.updateVolstationOwnerAccount },
                    info,
                ).pipe(timeout(10000))
            );

            return response;
        } catch (error) {
            Logger.error(`Falha ao atualizar conta VoltStation -> ` + JSON.stringify(info));
            throw new Error(`Falha ao atualizar conta VoltStation`);
        }
    }

    async list(filter: FilterDTO): Promise<any[]> {
        try {
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.findVolstationOwnerAccount },
                    { filter },
                ).pipe(timeout(10000))
            );

            return response;
        } catch (error) {
            Logger.error(`Falha ao listar contas VoltStation -> ` + JSON.stringify(filter));
            throw new Error(`Falha ao listar contas VoltStation`);
        }
    }
}