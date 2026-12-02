import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { OtaStepRequestInterface, OtaStepResponseInterface } from "./types/ota-step-request.interface";

@Injectable()
export class BusOtaStepService {

    private readonly logger = new Logger(BusOtaStepService.name);

    constructor(
        @Inject(MessageBusClients.busEws023Client)
        private readonly client: ClientProxy,
    ) {}

    /**
     * Encaminha a etapa ao ews023. Fire-and-wait leve: o device nao pode ficar
     * bloqueado reportando progresso enquanto baixa ou grava.
     *
     * O retorno e' o ack do encaminhamento — false significa que a etapa nao foi
     * persistida no ews023, e quem chamou decide se a reenvia.
     */
    async report(data: OtaStepRequestInterface): Promise<boolean> {
        try {
            const response = await firstValueFrom(
                this.client
                    .send<OtaStepResponseInterface>({ cmd: MessageBusServicesName.ews023_otaStep }, data)
                    .pipe(timeout(15000)),
                { defaultValue: undefined },
            );
            return !!response?.ok;
        } catch (error) {
            this.logger.error(`Falha ao encaminhar step de atualizacao ao ews023 -> ${JSON.stringify(error)}`);
            return false;
        }
    }
}
