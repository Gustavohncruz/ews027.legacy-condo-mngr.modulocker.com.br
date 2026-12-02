import { Body, Controller, Patch, Post } from "@nestjs/common";
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { TransactionInsertDTO } from "./types/transaction-insert.dto";
import { TransactionUpdateDTO } from "./types/transaction-update.dto";
import { TransactionService } from "src/common/services/delphi/transaction/transaction.service";

@Controller({
    path: "transaction",
    version: '1'
})
export class TransactionController {

    constructor(
        private readonly transactionService: TransactionService
    ) { }

    /**
     * @brief insere Transação
     * @param dto 
     * @returns 
     */
    @Post()
    @ApiOperation({
        summary: "Inserir transação",
        description: "Realiza a inclusão de uma lista de transação.",
    })
    @ApiBody({
        type: [TransactionInsertDTO],
        description: "Lista de transação para inclusão",
    })
    @ApiCreatedResponse({
        description: "transação inseridas com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar inclusão.",
    })
    async insertTransaction(@Body() dto: TransactionInsertDTO) {

        return await this.transactionService.insertTransaction(dto);
    }

    /**
     * @brief atualiza Transação
     * @param dto 
     * @returns 
     */
    @Patch()
    @ApiOperation({
        summary: "Atualizar transações",
        description: "Realiza a atualização de uma lista de transações.",
    })
    @ApiBody({
        type: [TransactionUpdateDTO],
        description: "Lista de transações para atualização",
    })
    @ApiResponse({
        status: 200,
        description: "Transações atualizados com sucesso.",
    })
    @ApiBadRequestResponse({
        description: "Erro ao processar atualização.",
    })
    async updateTransaction(@Body() dto: TransactionUpdateDTO) {

        return await this.transactionService.updateTransaction(dto);
    }
}