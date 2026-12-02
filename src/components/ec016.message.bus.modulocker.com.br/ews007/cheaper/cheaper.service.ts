import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { IGenerateCheaperCredential } from "src/components/ec010.types.modulocker.com.br/ews-007/cheaper/generate-cheaper.interface";
import { ICheaperCredentialResult } from "src/components/ec010.types.modulocker.com.br/ews-007/cheaper/cheaper-credential-result.interface";

@Injectable()
export class BusCheaperService {

    constructor(
        @Inject(MessageBusClients.busEws007Client)
        private readonly client: ClientProxy
    ) { }

    async generate(data: IGenerateCheaperCredential): Promise<ICheaperCredentialResult> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.cheaperGenerate },
                    data
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao gerar cheaper-credential';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'BusCheaperService');
            throw new Error(errorMsg);
        }
    }
}
