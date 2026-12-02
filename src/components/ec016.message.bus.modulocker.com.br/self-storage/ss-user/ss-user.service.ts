import { Inject, Injectable, Logger } from "@nestjs/common";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { ClientProxy } from "@nestjs/microservices";
import { defaultIfEmpty, firstValueFrom, timeout } from "rxjs";
import { SSUserRequestInterface, SSUserUpdateRequestInterace } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user-request.interface";
import { SSUserInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user.interface";
import { RentedUserBoxesListInterface } from "src/components/ec010.types.modulocker.com.br/self-storage/user/ss-user-rented-boxes.interface";

@Injectable()
export class BusSelfStorageUserService {

    constructor(
        @Inject(MessageBusClients.busSelfStorageClient)
        private readonly client: ClientProxy
    ) { }

    async checkUser(data: SSUserRequestInterface): Promise<SSUserInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssUserCheck },
                    data
                ).pipe(timeout(15000))
            );

            return response;
 
        } catch (error) {

            let errorMsg = 'Falha ao verificar o usuário';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'SsUserService');
            throw new Error(errorMsg);
        }
    }

    async setUser(data: SSUserUpdateRequestInterace): Promise<SSUserInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssUserSet },
                    data
                ).pipe(timeout(15000))
            );

            return response;
 
        } catch (error) {

            let errorMsg = 'Falha ao verificar o usuário';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'SsUserService');
            throw new Error(errorMsg);
        }
    }

    async getUserRentedBoxes(data: SSUserRequestInterface): Promise<RentedUserBoxesListInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssUserRentedBoxes },
                    data
                ).pipe(timeout(15000))
            );

            return response;
 
        } catch (error) {

            let errorMsg = 'Falha ao buscar boxes ativos';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'SsUserService');
            throw new Error(errorMsg);
        }
    }

    async recoveryPassword(data: SSUserRequestInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ssUserPasswordRecovery },
                    data
                ).pipe(
                    timeout(15000),
                    defaultIfEmpty({})
                )
            );

            return response;
 
        } catch (error) {

            let errorMsg = 'Falha ao verificar o usuário';
            Logger.error(`${errorMsg} -> ${JSON.stringify(error)}`, 'SsUserService');
            throw new Error(errorMsg);
        }
    }
}