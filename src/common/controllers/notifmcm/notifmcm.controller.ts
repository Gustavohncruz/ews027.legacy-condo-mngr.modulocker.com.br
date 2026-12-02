import { Body, Controller, HttpException, Post } from "@nestjs/common";
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiOperation } from "@nestjs/swagger";
import { NotifMcmService } from "src/common/services/delphi/notifMcm/notifMcm.service";
import { NotifMcmInsertDTO } from "./types/notifmcm.dto";

@Controller({
    path: "notifmcm",
    version: '1'
})
export class NotifMcmController {

    constructor(
        private readonly notifMcmService: NotifMcmService,
    ){}
    
    /**
     * @brief Insere evento do Modulocker
     * @param dto 
     * @returns 
     */
    @Post()
    @ApiOperation({
    summary: "Inserir evento do Modulocker",
    description: "Realiza a inclusão do evento do Modulocker.",
    })
    @ApiBody({
        type: [NotifMcmInsertDTO],
        description: "Lista de evento do Modulocker para inclusão",
    })
    @ApiCreatedResponse({
        description: "Evento do Modulocker inseridos com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar inclusão.",
    })
    async insertNotifMcm(@Body() dto: NotifMcmInsertDTO) {
     
        try {

            const notifMcm = await this.notifMcmService.insertNotifMcm(dto);
            return notifMcm;


        } catch(error : any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }
}