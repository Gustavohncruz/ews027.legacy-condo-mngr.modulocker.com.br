import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom, timeout } from "rxjs";
import { MessageBusClients, MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";

@Injectable()
export class MlCondoLegacyStatusService {
    private readonly logger = new Logger(MlCondoLegacyStatusService.name);
    
    constructor(
        @Inject(MessageBusClients.busClient) 
        private readonly client: ClientProxy,
    ) {}
    
    /**
     * Obtém o status do equipamento pelo número de série
     * @param serialNumber Número de série do equipamento
     * @returns Status do equipamento
     */
    async getMlCondoLegacyStatus(serialNumber: string) {
        try {
            this.logger.debug(`Buscando status do equipamento: ${serialNumber}`);
            
            // Enviar requisição para o microservice e aguardar resposta
            // Adicionando timeout de 10 segundos para evitar chamadas bloqueantes
            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ML_LEGACY_STATUS },
                    serialNumber
                ).pipe(timeout(120000)) // Dois minutos...
            );
                        
            return response;

        } catch (error) {
            this.logger.error(`Erro ao buscar status do equipamento ${serialNumber}: ${error.message}`);
            throw new Error(`Falha ao buscar status do equipamento: ${error.message}`);
        }
    }
    
    /**
     * Verifica se a conexão com o serviço de mensagens está ativa
     * @returns true se a conexão estiver ativa
     */
    async isServiceHealthy(): Promise<boolean> {
        
        try {
            await firstValueFrom(
                this.client.send(
                    { cmd: 'health_check' },
                    {}
                ).pipe(timeout(5000))
            );
            return true;
        } catch (error) {
            this.logger.warn(`Serviço de mensagens não está saudável: ${error.message}`);
            return false;
        }
    }
}