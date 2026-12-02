import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from "@nestjs/common";
import { ApiBadRequestResponse, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { AppError } from "src/common/exceptions/appError";
import { ComplementDefaultService } from "src/common/services/delphi/complementDefault/complementDefault.service";
import { ComplementDefaultInsertDTO } from "./types/complementDefault-insert.dto";

@Controller({
    path: "complementdefault",
    version: '1'
})
export class ComplementDefaultController {

    constructor(
        private readonly complementDefautService: ComplementDefaultService,
    ) { }

    /**
    * @brief insere Complemento padrão de um modulocker
    * @param dto 
    * @returns 
    */
    @Post()
    @ApiOperation({
        summary: "Inserir Complemento padrão de um modulocker",
        description: "Cria um novo Complemento padrão de um modulocker.",
    })
    @ApiBody({
        type: ComplementDefaultInsertDTO,
    })
    @ApiOkResponse({
        description: "Registro criado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao inserir registro.",
    })
    async InsertComplementDefaultModulocker(@Body() dto: ComplementDefaultInsertDTO) {

        try {

            const modulocker = await this.complementDefautService.upsertComplementDefaultModulocker(dto);
            return modulocker;

        } catch (error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }

    /**
    * @brief Deleta o Complemento padrão de um modulocker
    * @param uuidMcm 
    */
    @Delete('modulocker/:uuid')
    @ApiOperation({
        summary: "Excluir Complemento padrão de um modulocker",
        description: "Remove um Complemento padrão de um modulocker pelo UUID.",
    })
    @ApiParam({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Complemento padrão de um modulocker",
    })
    @ApiResponse({
        status: 200,
        description: "Complemento padrão de um modulocker removido com sucesso.",
    })
    @ApiResponse({
        status: 404,
        description: "Complemento padrão de um modulocker não encontrado.",
    })
    async deleteComplementDefaultModulocker(@Param('uuid') uuidMcm: string) {
        try {

            await this.complementDefautService.deleteComplementDefaultModulocker(uuidMcm);

        } catch (error) {

            if (error instanceof AppError) {
                throw error;
            }

            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);

        }
    }
}