import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { AppUserSaveRequest } from "./app-user-save.interface";
import { AppUserReadRequest } from "./app-user-read.interface";
import { AppUserAddToCondoRequest } from "./app-user-add-to-condo.interface";
import { AppUserPhoneChangeRequest } from "./app-user-phone-change.interface";

/**
 * O cadastro do morador vindo do app.
 *
 * Prazo maior que o dos outros canais do app: e uma transacao que cria conta,
 * vinculo, unidade e destinatario, e ainda marca o sincronismo com o
 * modulocker.
 */
@Injectable()
export class Bus034AppUserService {

    private readonly logger = new Logger(Bus034AppUserService.name);

    private static readonly timeoutMs: number = 40_000;

    /** A leitura nao escreve nada, e o app a repete a cada abertura. */
    private static readonly readTimeoutMs: number = 15_000;

    constructor(
        @Inject(MessageBusClients.busEws034Client)
        private readonly client: ClientProxy,
    ) { }

    /** A raiz do contrato: o morador, os condominios e os complementos. */
    async read(request: AppUserReadRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews034_appUserRead }, request)
                    .pipe(timeout(Bus034AppUserService.readTimeoutMs))
            );

        } catch (error) {

            const errorMsg = 'Falha ao ler o morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * O morador que ja existe entrando num condominio novo.
     *
     * Cria o vinculo e os complementos vazios da tela, e devolve a leitura do
     * morador ja com o condominio dentro. Prazo do cadastro, e nao o da leitura:
     * escreve vinculo e complementos.
     */
    async addToCondo(request: AppUserAddToCondoRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews034_appUserAddToCondo }, request)
                    .pipe(timeout(Bus034AppUserService.timeoutMs))
            );

        } catch (error) {

            const errorMsg = 'Falha ao vincular o morador ao condominio no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async save(request: AppUserSaveRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews034_appUserSave }, request)
                    .pipe(timeout(Bus034AppUserService.timeoutMs))
            );

        } catch (error) {

            const errorMsg = 'Falha ao gravar o cadastro do morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /** A troca do telefone do morador que ja existe. Ver a nota na interface. */
    async changePhone(request: AppUserPhoneChangeRequest): Promise<MessageBusResponse> {

        try {

            return await firstValueFrom(
                this.client
                    .send({ cmd: MessageBusServicesName.ews034_appUserPhoneChange }, request)
                    .pipe(timeout(Bus034AppUserService.timeoutMs))
            );

        } catch (error) {

            const errorMsg = 'Falha ao trocar o telefone do morador no ews034';
            this.logger.error(`${errorMsg} -> ${error?.message ?? JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}
