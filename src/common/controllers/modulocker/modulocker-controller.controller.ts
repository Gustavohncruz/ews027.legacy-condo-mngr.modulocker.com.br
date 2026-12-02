import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Put, Res } from "@nestjs/common";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ModulockerService } from "src/common/services/delphi/modulocker/modulocker.service";
import { FilterData, FilterExtractor } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { generateFiltersAndOrdenations } from "src/components/ec018.query-filter.modulocker.com.br/filters-from/filter.from";
import { AppError } from "src/common/exceptions/appError";
import { ModulockerPatchDTO, ModulockerUpdateDTO } from "./types/modulocker-update.dto";
import { ModulockerInsertDTO } from "./types/modulocker-insert.dto";
import { ApiBadRequestResponse, ApiBody, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam } from "@nestjs/swagger";
import { Response } from 'express';

@Controller({
    path: "modulocker",
    version: '1'
})
export class ModulockerController {

    constructor(
        private readonly modulockerService: ModulockerService,
    ){}

    /**
     * @brief lista os modulocker
     * @returns 
     */
    @Get()
    @ApiOperation({
        summary: "Listar Modulockers",
        description: "Retorna a lista de Modulockers com filtros.",
    })
    @ApiOkResponse({
        description: "Lista retornada com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao listar registros.",
    })
    async handleListModulockers(@FilterExtractor(MlMcm) filter: FilterData) {
     
        try {

            const modulockers = await this.modulockerService.list(filter);
            return modulockers;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }    

    /**
     * @brief retorna o tamanho da lista de Modulockers
     * @param filter 
     * @returns 
     */
    @Get('size')
    @ApiOperation({
        summary: "Quantidade de Modulockers",
        description:
        "Retorna a quantidade de registros conforme filtros.",
    })
    @ApiOkResponse({
        description: "Quantidade retornada com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao contar registros.",
    })
    async handleSizeOfModulockers(@FilterExtractor(MlMcm) filter: FilterData) {
     
        try {

            const count = await this.modulockerService.count(filter);
            return count;


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }
    }        

    /**
     * @brief retorna os filtros disponiveis para esse consulta
     * @returns 
     */
    @Get('filters') 
    @ApiOperation({
        summary: "Filtros disponíveis",
        description:
        "Retorna os filtros e ordenações disponíveis para consulta.",
    })
    @ApiOkResponse({
        description: "Filtros retornados com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao buscar filtros.",
    })
    async handleFilters() {
     
        try {

            return generateFiltersAndOrdenations(MlMcm, true);


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }                
    }

    /**
     * @brief atualiza os dados do Modulocker no contexto da aplicação
     * @param dto 
     * @returns 
     */
    @Put()
    @ApiOperation({
        summary: "Atualizar Modulocker",
        description:
        "Atualiza os dados do Modulocker no contexto da aplicação.",
    })
    @ApiBody({
        type: ModulockerUpdateDTO,
    })
    @ApiOkResponse({
        description: "Registro atualizado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao atualizar registro.",
    })
    async handleUpdateDescription(@Body() dto: ModulockerUpdateDTO) {
     
        try {

            const modulocker = await this.modulockerService.updateModulockerCondoInfo(dto);
            return modulocker;


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }

    /**
     * @brief insere um Modulocker
     * @param dto 
     * @returns 
     */
    @Post()
    @ApiOperation({
        summary: "Inserir Modulocker",
        description: "Cria um novo Modulocker.",
    })
    @ApiBody({
        type: ModulockerInsertDTO,
    })
    @ApiOkResponse({
        description: "Registro criado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao inserir registro.",
    })
    async handleInsertModulockers(@Body() dto: ModulockerInsertDTO) {
     
        try {

            const modulocker = await this.modulockerService.insertModulockerCondoInfo(dto);
            return modulocker;


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }

    /**
     * @brief atualiza os dados do Modulocker
     * @param dto 
     * @returns 
     */
    @Patch()
    @ApiOperation({
        summary: "Atualização parcial",
        description:
        "Atualiza parcialmente os dados do Modulocker.",
    })
    @ApiBody({
        type: ModulockerPatchDTO,
    })
    @ApiOkResponse({
        description: "Registro atualizado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao atualizar registro.",
    })
    async handlePatchModulocker(@Body() dto: ModulockerPatchDTO) {
     
        try {

            const modulocker = await this.modulockerService.patchModulockerCondoInfo(dto);
            return modulocker;


        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }    

    /**
    * @brief Deleta o Modulocker
    * @param uuidMcm 
    */
    @Delete(':uuid')
    @ApiOperation({
        summary: "Excluir Modulocker",
        description: "Remove um Modulocker pelo UUID.",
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
    async DeleteCondo(@Param('uuid') uuidMcm: string) {
        try {           
                    
            await this.modulockerService.deleteModulocker(uuidMcm);              
        
        } catch (error) {            
               
            if (error instanceof AppError) 
            {
                throw error;
            }
                  
            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);
                   
        }
    }

    @Get('keepAlive/:id')
    async keepAliveMCM(@Param('id') snMcm: string, @Res() res: Response) {        
                
        const ticketToken = await this.modulockerService.processKeepAlive(snMcm);
        
        if (!ticketToken) {
            return res.status(HttpStatus.OK).send();
        }

        return res.status(HttpStatus.OK).json({ TICKET: ticketToken });
    }

    /**
    * @brief Importa o Modulocker
    * @param uuidInstall 
    */
    @Get(':uuid')
    @ApiOperation({
        summary: "Importa Modulocker",
        description: "Importa Modulocker pelo UUID.",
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
    async importModulockerCondo(@Param('uuid') uuidInstall: string) {
        try {           
                    
            return await this.modulockerService.importModulockerCondo(uuidInstall);              
        
        } catch (error) {            
               
            if (error instanceof AppError) 
            {
                throw error;
            }
                  
            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);
                   
        }
    }
}