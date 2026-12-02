import { Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { AppError } from "src/common/exceptions/appError";
import { ComplementService } from "src/common/services/delphi/complement/complement.service";


@Controller({
    path: "complement",
    version: '1'
})
export class ComplementController {

    constructor(
        private readonly complementService: ComplementService,
    ){}
    
    /**
    * @brief Pesquisa o tipo de complemento
    * @param uuidTipoComplemento 
    */
    @Get('tipo/:uuid')
    async findByUuidTipoComplemento(@Param('uuid') uuidTipoComplemento: string) {
        try {           
            
            const tipoComplemento = await this.complementService.findByUuidTipoComplemento(uuidTipoComplemento);
            
            return tipoComplemento;

        }catch (error) {
            if (error instanceof AppError) throw error;

            if (error instanceof Error &&
                error.message === 'Tipo de complemento não encontrado') {
                throw new HttpException(error.message, HttpStatus.NOT_FOUND);
            }

            throw new HttpException(
                'Erro interno ao processar a requisição',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }        
    }

    /**
    * @brief Deleta o Tipo de complemento de um condomínio
    * @param uuidInstall 
    */
    @Delete('condo/:uuid')
    @ApiOperation({
        summary: "Excluir Tipo de Complemento de um Condomínio",
        description: "Remove um Tipo de Complemento de um Condomínio pelo UUID.",
    })
    @ApiParam({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Tipo de Complemento de um Condomínio",
    })
    @ApiResponse({
        status: 200,
        description: "Tipo de Complemento de um Condomínio removido com sucesso.",
    })
    @ApiResponse({
        status: 404,
        description: "Tipo de Complemento de um Condomínio não encontrado.",
    })
    async deleteTipoComplementoCondo(@Param('uuid') uuidTipoComplementoCondo: string) {
        try {           
                    
            await this.complementService.deleteTipoComplementoCondo(uuidTipoComplementoCondo);              
        
        } catch (error) {            
               
            if (error instanceof AppError) 
            {
                throw error;
            }
                  
            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);
                   
        }
    }
}