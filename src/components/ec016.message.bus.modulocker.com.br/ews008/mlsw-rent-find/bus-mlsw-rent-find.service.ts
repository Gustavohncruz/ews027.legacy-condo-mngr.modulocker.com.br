import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import {
    MlswRentFindRequestInterface,
    MlswRentFindResultInterface
} from "src/components/ec010.types.modulocker.com.br/mlsw/mlsw-rent-find.interface";

/**
 * Busca da encomenda do usuário em outro Modulocker (CONTRATO_MLSW §3.6).
 *
 * O device corta em 8 s, porque tem alguém de pé na frente do equipamento
 * esperando. Aqui o timeout é menor que o dos outros clients pela mesma razão:
 * resposta que chega depois disso não serve mais para ninguém.
 *
 * Falha vira lista vazia, não exceção: o device trata "não achei" e "não deu
 * para perguntar" do mesmo jeito, dizendo "dados inválidos" como sempre fez.
 */
@Injectable()
export class BusMlswRentFindService {

    private readonly logger = new Logger(BusMlswRentFindService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async findRents(data: MlswRentFindRequestInterface): Promise<MlswRentFindResultInterface> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_mlswRentFind },
                    data
                ).pipe(timeout(6000)),
                { defaultValue: undefined }
            );

            return response ?? { rents: [] };

        } catch (error) {

            this.logger.error(`Falha ao buscar encomendas do usuário -> ${JSON.stringify(error)}`);

            return { rents: [] };
        }
    }
}
