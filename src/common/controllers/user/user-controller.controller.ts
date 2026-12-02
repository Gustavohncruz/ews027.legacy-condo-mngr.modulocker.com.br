import { Body, Controller, Get, HttpException, Param, Patch, Post, Put } from "@nestjs/common";
import { UserService } from "src/common/services/delphi/user/user.service";
import { UsuarioInsertDTO } from "./types/usuario.dto";
import { UsuarioUpdateDTO } from "./types/usuarioUpdate.dto";
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";

@Controller({
    path: "user",
    version: '1'
})
export class UserController {

    constructor(
        private readonly userService: UserService,
    ){}
    
    /**
     * @brief insere Usuário
     * @param dto 
     * @returns 
     */
    @Post()
    @ApiOperation({
    summary: "Inserir usuário",
    description: "Realiza a inclusão de um usuário.",
    })
    @ApiBody({
        type: UsuarioInsertDTO,
        description: "Usuário para inclusão",
    })
    @ApiCreatedResponse({
        description: "Usuário inserido com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar inclusão.",
    })
    async handleInsertUser(@Body() dto: UsuarioInsertDTO) {
     
        try {

            const user = await this.userService.insertUserCondo(dto);
            return user;


        } catch(error : any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.statusCode ?? error?.status ?? 400);
        }            
    }

    /**
     * @brief atualiza Usuário
     * @param dto 
     * @returns 
     */
    @Patch()
    @ApiOperation({
        summary: "Atualizar usuário",
        description: "Realiza a atualização de um usuário.",
    })
    @ApiBody({
        type: UsuarioUpdateDTO,
        description: "Usuário para atualização",
    })
    @ApiResponse({
        status: 200,
        description: "Usuário atualizado com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar atualização.",
    })
    async handleUpdateUser(@Body() dto: UsuarioUpdateDTO) {
     
        try {

            const user = await this.userService.updateUserCondo(dto);
            return user;

        } catch(error : any) {
            
            const status = error?.statusCode || error?.status || 500;                        
            const message = error?.message || 'Erro interno ao executar a operação';            
                       
            throw new HttpException(message, status);
        }            
    }

    /**
     * @brief Importar Usuários
     * @param dto 
     * @returns 
     */
    @Post(':uuid')
    @ApiOperation({
    summary: "Importar usuários",
    description: "Realiza a importação de uma lista de usuários.",
    })
    @ApiParam({
            name: "uuid",
            example:
            "550E8400-E29B-41D4-A716-446655440000",
            description: "UUID do Modulocker",
        })
    @ApiCreatedResponse({
        description: "Usuários importados com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar importação de usuários.",
    })
    async importUser(@Param('uuid') uuidInstall: string) {
     
        try {
            await this.userService.importUser(uuidInstall);

        } catch(error : any) {

            throw new HttpException(error?.message ?? 'Erro ao executar a operação', error?.status ?? 400);
        }            
    }
}