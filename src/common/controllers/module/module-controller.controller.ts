import { Body, Controller, Delete, HttpException, HttpStatus, Param, Post } from "@nestjs/common";
import { AppError } from "src/common/exceptions/appError";
import { ApiBadRequestResponse, ApiBody, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam } from "@nestjs/swagger";
import { ModuleService } from "src/common/services/delphi/module/module.service";
import { ModuleInsertDTO } from "./types/module-insert.dto";

@Controller({
    path: "module",
    version: '1'
})
export class ModuleController {

    constructor(
        private readonly moduleService: ModuleService,
    ){}    

    /**
     * @brief insere um Modulo
     * @param dto 
     * @returns 
     */
    @Post()
    @ApiOperation({
        summary: "Inserir Modulo",
        description: "Cria um novo Modulo.",
    })
    @ApiBody({
        type: ModuleInsertDTO,
    })
    @ApiOkResponse({
        description: "Registro criado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao inserir registro.",
    })
    async InsertModule(@Body() dto: ModuleInsertDTO) {
     
        try {

            const module = await this.moduleService.insertModule(dto);
            return module;


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }
    

    /**
    * @brief Deleta o Modulo
    * @param uuidMcm 
    */
    @Delete(':uuid')
    @ApiOperation({
        summary: "Excluir Modulo",
        description: "Remove um Modulo pelo UUID.",
    })
    @ApiParam({
        name: "uuid",
        example:
        "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do Modulocker",
    })
    @ApiNoContentResponse({
        description: "Registro removido com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao remover registro.",
    })
    async DeleteModule(@Param('uuid') uuidUnidadeLogica: string) {
        try {           
                    
            await this.moduleService.deleteModule(uuidUnidadeLogica);              
        
        } catch (error) {            
               
            if (error instanceof AppError) 
            {
                throw error;
            }
                  
            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);
                   
        }
    }
}