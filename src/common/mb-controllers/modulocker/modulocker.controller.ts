import { MlMcm } from '../../models/delphi/MlMcm/MlMcm.entity';
import { LegacyCondoFilter, LegacyCondoModulockerInfo } from "src/components/ec016.message.bus.modulocker.com.br/legacy-condo/types/legacy-condo.types";
import { MessageBusServicesName } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-services";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { LegacyModulockerInterface, MLegacyCondoInfo } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { MessagePattern } from "@nestjs/microservices";
import { Controller, Logger } from "@nestjs/common";
import { ModulockerAddressInfoInterface, RequestModulockerAddressInterface } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/request-modulocker-address.interfaces";
import { CreateModulockerInterface } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/modulocker/createModulocker.interface';
import { ModulockerPatchDTO } from 'src/common/controllers/modulocker/types/modulocker-update.dto';
import { MessageBusResponse, MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";

@Controller()
export class BusModulockerController {

    constructor(
        private readonly modulockerService: ModulockerService,
    ) { }

    /**
     * @brief lista os modulockers da plataforma legada
     */
    @MessagePattern({ cmd: MessageBusServicesName.modulockerInfo })
    async handleListModulocker(data: LegacyCondoFilter): Promise<QueryFormaterInterface> {

        try {

            return await this.modulockerService.list({
                where: data?.where,
                skip: data.offset,
                take: data.limit,
            })

        } catch (error) {

        }
    }

    /**
     * @brief lista a quantidade de modulockers da plataforma legada
     */
    @MessagePattern({ cmd: MessageBusServicesName.modulockerSize })
    async handleSizeModulocker(data: LegacyCondoFilter): Promise<number> {

        try {

            return await this.modulockerService.count({
                where: data?.where,
                skip: data.offset,
                take: data.limit
            })

        } catch (error) {

        }
    }

    /**
     * @brief atualiza os dados de um modulocker da plataforma legada
     */
    @MessagePattern({ cmd: MessageBusServicesName.modulockerUpdate })
    async handleUpdateModulocker(data: LegacyModulockerInterface): Promise<LegacyCondoModulockerInfo> {

        try {

            const mod = await this.modulockerService.updateModulockerCondoInfo({
                id: data.uuidMcm,
                description: data.descriptionMcm,
                validityMinutes: data.validityMinutes
            });
            return mod;

        } catch (error) {

        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.modulockerAddressByCondo })
    async handleAddressByCondo(data: RequestModulockerAddressInterface): Promise<ModulockerAddressInfoInterface> {

        try {

            const mls = await this.modulockerService.findByCondoId(data.condoId);

            if (mls.length > 0) {
                const mcm = mls[0];
                const cepFormatado = mcm.endereco.cep?.toString().padStart(8, '0').replace(/(\d{5})(\d{3})/, '$1-$2') ?? '';
                let address = `${mcm.endereco.logradouro}, ${mcm.endereco.numero} - ${mcm.endereco.cidade.dsCidade} - ${mcm.endereco.cidade.uf.dsUf}, ${cepFormatado}`;
                return {
                    address: address
                }
            } else {
                return {
                    address: ''
                }
            }

        } catch (error) {

        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_modulockerCreate })
    async handleInsertModulockers(data: CreateModulockerInterface): Promise<MessageBusResponse> {
        Logger.debug(`Insert Modulocker Payload -> ${JSON.stringify(data)}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: "Modulocker criado"
        };

        try {

            const modulocker = await this.modulockerService.insertModulockerCondoInfo(data);
            response.payload = modulocker;
            Logger.debug(`Insert Modulocker Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Insert Modulocker Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao criar Modulocker'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_modulockerUpdate })
    async handlePatchModulocker(data: ModulockerPatchDTO): Promise<MessageBusResponse> {
        Logger.debug(`Update Modulocker Payload -> ${JSON.stringify(data)}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            const modulocker = await this.modulockerService.patchModulockerCondoInfo(data);
            response.payload = modulocker;
            Logger.debug(`Update Modulocker Response -> ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);

            Logger.error(`Update Modulocker Error -> ${errorMessage}`);
            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao editar Modulocker'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_modulockerDelete })
    async DeleteModulocker(uuidMcm: string): Promise<MessageBusResponse> {

        Logger.debug(`Delete Modulocker Payload -> uuidMcm: ${uuidMcm}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.modulockerService.deleteModulocker(uuidMcm);

            Logger.debug(`Delete Modulocker Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Delete Modulocker Error -> uuidMcm: ${uuidMcm} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao deletar Modulocker'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_modulockerKeepAlive })
    async processKeepAlive(snMcm: string): Promise<MessageBusResponse> {
        Logger.debug(`KeepAlive Modulocker Payload -> snMcm: ${snMcm}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            let qrcode = await this.modulockerService.processKeepAlive(snMcm);

            if (!qrcode) {
                response.code = MessageBusResponseCode.Error

                Logger.debug(`KeepAlive Modulocker Response: ${JSON.stringify(response)}`);
                return response
            }

            response.payload = {
                qrcode: qrcode
            }

            Logger.debug(`KeepAlive Modulocker Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {

            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`KeepAlive Modulocker Error -> ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao realizar KeepAlive do Modulocker'
            return response;
        }
    }

    @MessagePattern({ cmd: MessageBusServicesName.ews027_modulockerImport })
    async importModulockerCondo(uuidInstall: string): Promise<MessageBusResponse> {

        Logger.debug(`Importa Modulocker Payload -> uuidInstall: ${uuidInstall}`);

        let response: MessageBusResponse = {
            code: MessageBusResponseCode.Ok,
            message: ""
        };

        try {

            await this.modulockerService.importModulockerCondo(uuidInstall);

            Logger.debug(`Importa Modulocker Response: ${JSON.stringify(response)}`);

            return response;

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
            Logger.error(`Importa Modulocker Error -> uuidInstall: ${uuidInstall} | Detalhe: ${errorMessage}`);

            response.code = MessageBusResponseCode.Error;
            response.message = 'Falha ao importar Modulocker'
            return response;
        }
    }
    
}