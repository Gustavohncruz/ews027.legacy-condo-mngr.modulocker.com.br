import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { MessageBusClients, MessageBusServicesName } from "../../message-bus-services";
import { firstValueFrom, timeout } from "rxjs";
import { DeviceSettingsGetRequest } from "src/components/ec010.types.modulocker.com.br/ews008/device-settings/device-settings-request.interface";
import { DeviceRequestsInterface } from "src/components/ec010.types.modulocker.com.br/ews008/device-requests/device-requests.interface";
import { DeviceFindBySerialResponse } from "src/components/ec010.types.modulocker.com.br/ews008/device-requests/device-find-by-serial.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { ResolveEnrollTokenResponse } from "../enroll-token/resolve-enroll-token.interface";
import { DeviceIdentityResponse } from "./device-identity.interface";

@Injectable()
export class BusDeviceSettingsService {

    private readonly logger = new Logger(BusDeviceSettingsService.name);

    constructor(
        @Inject(MessageBusClients.busEws008Client)
        private readonly client: ClientProxy
    ) { }

    async findByCode(request: DeviceSettingsGetRequest): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceSettingsFindByCode },
                    request
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar Draft Settings';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async setUsed(request: DeviceSettingsGetRequest): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceSettingsSetUsed },
                    request
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao marcar Device Settings como usado';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Resolve o device (modulocker) e seu uuid a partir do serialNumber
     * @param serialNumber
     * @returns { id, serialNumber } ou undefined se não encontrado
     */
    async findBySerial(serialNumber: string): Promise<DeviceFindBySerialResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceFindBySerial },
                    { serialNumber }
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao buscar device por serialNumber';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Quem é o device dono de um token `modulocker-auth`.
     *
     * O token é o `apiToken` do device, que o ews008 gera e empurra ao aparelho
     * como `MODULOCKER_AUTH`. Só o ews008 o conhece, então quem precisa saber
     * de quem é uma requisição de aparelho pergunta aqui em vez de confiar no
     * header.
     *
     * Devolve a identidade do equipamento e o que se precisa para decidir
     * acesso — estado de vida, ativação e grupo. O token nunca volta na
     * resposta.
     *
     * @return o device, ou `undefined` quando o token não corresponde a
     *         nenhum; o chamador trata isso como credencial inválida.
     */
    async getDeviceByAuth(authToken: string): Promise<DeviceIdentityResponse | undefined> {

        try {

            return await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceGetByAuth },
                    { authToken }
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

        } catch (error) {

            const errorMsg = 'Falha ao obter o device pelo token';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Obtém do ews008 os insumos da assinatura de ativação de um device
     * (HASH_KEY, MODULOCKER_ID, MODULOCKER_SERIAL_NUMBER) para computar o HMAC.
     */
    async activate(serialNumber: string): Promise<MessageBusResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceActivate },
                    { serialNumber }
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao obter os insumos de ativação do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Obtém do ews008 os insumos da assinatura de ativação de um device
     * (HASH_KEY, MODULOCKER_ID, MODULOCKER_SERIAL_NUMBER) para computar o HMAC.
     * Consumido pelo ews033 no write-active-hash.
     */
    async getActivationSecret(serialNumber: string): Promise<{ hashKey: string; modulockerId: string; serialNumber: string }> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceActivationSecretGet },
                    { serialNumber }
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao obter os insumos de ativação do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Valida no ews008 um token de resident-enroll (9 dígitos base36) e
     * resolve o device. Em falha de barramento retorna inválido (não lança) — o
     * chamador (ews003) trata como token não reconhecido.
     */
    async resolveEnrollToken(token: string): Promise<ResolveEnrollTokenResponse> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_resolveEnrollToken },
                    { token }
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response ?? { valid: false, reason: 'bus_unavailable' };

        } catch (error) {

            this.logger.error(`Falha ao resolver enroll token -> ${JSON.stringify(error)}`);
            return { valid: false, reason: 'bus_error' };
        }
    }

    async readModules(request: DeviceRequestsInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceReadModules },
                    request
                ).pipe(timeout(15000))
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ler device modules';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    /**
     * @brief Manda o ews008 gravar as settings reportadas pelo device.
     *
     * Quem decide o que entra e' o ews008, dono das settings: ele so' escreve o
     * que o template marca como editavel pelo device e nunca um segredo. Aqui
     * so' trafega o que o device reportou.
     *
     * @param request serialNumber do device e payload { chave: valor }
     * @returns resumo do que foi gravado, ou undefined quando o ews008 recusou
     */
    async updateSettings(request: DeviceRequestsInterface): Promise<any> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceSettingsUpdate },
                    request
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar as settings do device';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }

    async writeModules(request: DeviceRequestsInterface): Promise<boolean> {

        try {

            const response = await firstValueFrom(
                this.client.send(
                    { cmd: MessageBusServicesName.ews008_deviceWriteModules },
                    request
                ).pipe(timeout(15000)),
                { defaultValue: undefined }
            );

            return response;

        } catch (error) {

            let errorMsg = 'Falha ao atualizar device modules';
            this.logger.error(`${errorMsg} -> ${JSON.stringify(error)}`);
            throw new Error(errorMsg);
        }
    }
}