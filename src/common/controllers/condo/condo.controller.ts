import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Put } from "@nestjs/common";
import { EndpointName } from "src/common/constants/endpoint-name";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { CondoLegacyService } from "src/common/services/delphi/condo/condo-legacy.service";
import { FilterData, FilterExtractor } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { generateFiltersAndOrdenations } from "src/components/ec018.query-filter.modulocker.com.br/filters-from/filter.from";
import { CondoInsertDTO, CondoUpdateDTO } from "./types/condo-update.dto";
import { AppError } from "src/common/exceptions/appError";
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";

@ApiTags("Condomínio")
@Controller({
  path: EndpointName.condoInstall,
  version: "1",
})
export class CondoController {

    constructor(
        private readonly condoService: CondoLegacyService,
    ) {}

    /**
     * @brief insere um condomínio
     * @param condo 
     */    
    @Post()
    @ApiOperation({
        summary: "Cadastrar condomínio",
        description: "Realiza o cadastro de um novo condomínio.",
    })
    @ApiBody({
        type: CondoInsertDTO,
        description: "Dados para criação do condomínio",
    })
    @ApiResponse({
        status: 201,
        description: "Condomínio cadastrado com sucesso.",
    })
    @ApiResponse({
        status: 400,
        description: "Erro ao cadastrar condomínio.",
    })
    async handleInsert(@Body() dto: CondoInsertDTO) {

        try {

            const condo = await this.condoService.insertCondoInfo(dto);
            return condo;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }        
    }

    /**
    * @brief Deleta o Condomínio
    * @param uuidInstall 
    */
    @Delete(':uuid')
    @ApiOperation({
        summary: "Excluir condomínio",
        description: "Remove um condomínio pelo UUID.",
    })
    @ApiParam({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do condomínio",
    })
    @ApiResponse({
        status: 200,
        description: "Condomínio removido com sucesso.",
    })
    @ApiResponse({
        status: 404,
        description: "Condomínio não encontrado.",
    })
    async DeleteCondo(@Param('uuid') uuidInstall: string) {
        try {           
                
            await this.condoService.deleteCondo(uuidInstall);              
    
        } catch (error) {            
           
           if (error instanceof AppError) 
            {
                throw error;
            }
              
            throw new HttpException('Erro interno ao processar a requisição', HttpStatus.INTERNAL_SERVER_ERROR);
               
        }
    }
    

    /**
     * @brief atualiza os dados do Condomínio
     * @param condo 
     */
    @Patch()
    @ApiOperation({
        summary: "Atualizar condomínio",
        description: "Atualiza os dados de um condomínio.",
    })
    @ApiBody({
        type: CondoUpdateDTO,
        description: "Dados para atualização",
    })
    @ApiResponse({
        status: 200,
        description: "Condomínio atualizado com sucesso.",
    })
    @ApiResponse({
        status: 400,
        description: "Erro ao atualizar condomínio.",
    })
    async handleEdit(@Body() dto: CondoUpdateDTO) {

        try {

            const condo = await this.condoService.updateCondo(dto);
            return condo;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }        
    }

    /**
     * @brief retorna os condomínios
     * @param filter 
     */
    @Get()
    @ApiOperation({
        summary: "Listar condomínios",
        description: "Retorna a lista de condomínios com filtros.",
    })
    @ApiResponse({
        status: 200,
        description: "Lista retornada com sucesso.",
    })
    async handleList(@FilterExtractor(MlInstall) filter: FilterData) {

        try {

            const installs = await this.condoService.list(filter);
            return installs;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }
    }

    /**
     * @brief retorna a quantidade
     * @param filter 
     */
    @Get('size')
    @ApiOperation({
        summary: "Quantidade de condomínios",
        description: "Retorna a quantidade total de condomínios.",
    })
    @ApiResponse({
        status: 200,
        description: "Quantidade retornada com sucesso.",
    })
    async handleSize(@FilterExtractor(MlInstall) filter: FilterData) {

        try {

            const size = await this.condoService.count(filter);
            return size;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }
    }

    /**
     * @brief retorna os filtros disponíveis
     */
    @Get('filters')
    @ApiOperation({
        summary: "Listar filtros",
        description: "Retorna os filtros disponíveis para pesquisa.",
    })
    @ApiResponse({
        status: 200,
        description: "Filtros retornados com sucesso.",
    })
    async handleFilters() {

        try {

            return generateFiltersAndOrdenations(MlInstall, true);

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }
    }

    /**
     * @brief importa um condomínio
     * @param condo 
     */    
    @Get(':uuid')
    @ApiOperation({
        summary: "Importa condomínio",
        description: "Importa um condomínio pelo UUID.",
    })
    @ApiParam({
        name: "uuid",
        example: "550E8400-E29B-41D4-A716-446655440000",
        description: "UUID do condomínio",
    })
    @ApiResponse({
        status: 201,
        description: "Condomínio cadastrado com sucesso.",
    })
    @ApiResponse({
        status: 400,
        description: "Erro ao cadastrar condomínio.",
    })
    async importCondo(@Param('uuid') uuidInstall: string) {

        try {

            const condo = await this.condoService.importCondo(uuidInstall);
            return condo;

        } catch(error: any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400)
        }        
    }

}