import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { MlGroupInterface } from "../../../ec010.types.modulocker.com.br/ews008/ml-group/ml-group.interface";
import { firstValueFrom, timeout } from "rxjs";

@Injectable()
export class BusMlGroupService {

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async create(data: MlGroupInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlGroupCreate },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao criar Ml Group';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusMlGroupService');
            throw new Error(errorMsg);
        }
    }

    /**
     * Garante o grupo do `ownerId` **sem reescrever o que já existe**.
     *
     * Use este, e não {@link create}, quando o grupo *pode* já existir com
     * armários pendurados: o `create` grava sempre, e gravar reenfileira
     * `SettingsSyncService` para cada device do grupo — que escreve as settings
     * no equipamento. Ver o docblock de `ews008_mlGroupEnsure`.
     *
     * A decisão de gravar ou não é do ews008, numa ida e volta só. Perguntar
     * aqui e gravar depois abriria janela entre as duas chamadas — e é
     * justamente um syncable assíncrono criando o grupo nesse intervalo que
     * este caminho existe para tolerar.
     */
    async ensure(data: MlGroupInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlGroupEnsure },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao garantir Ml Group';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusMlGroupService');
            throw new Error(errorMsg);
        }
    }
}