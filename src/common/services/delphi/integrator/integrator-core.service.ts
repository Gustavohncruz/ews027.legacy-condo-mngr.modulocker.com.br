import { Injectable, BadRequestException, InternalServerErrorException, HttpException, HttpStatus } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { InjectDataSource } from "@nestjs/typeorm";
import { IntegratorUpdateDto } from 'src/common/controllers/integrator/types/integrator-update.dto';

@Injectable()
export class IntegratorCoreService {
    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource) { }

    async IntegratorUpdate(payloadArray: IntegratorUpdateDto[]): Promise<any[]> {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();

        // Transação configurada com xiReadCommitted
        await qr.startTransaction('READ COMMITTED');

        try {
            const resultList = [];

            for (const integrator of payloadArray) {
                if (!integrator.UUIDINTEGRADOR) {
                    throw new BadRequestException('O campo UUIDINTEGRADOR é obrigatório.');
                }

                const setClauses: string[] = [];
                const params: any[] = [];
                let pIndex = 0; // Índice de parâmetro @0, @1, etc.

                // Mapeia dinamicamente os campos enviados
                if (integrator.NMINTEGRADOR !== undefined) {
                    setClauses.push(`NMINTEGRADOR = @${pIndex++}`);
                    params.push(integrator.NMINTEGRADOR.substring(0, 50));
                }
                if (integrator.TELEFONE !== undefined) {
                    setClauses.push(`TELEFONE = @${pIndex++}`);
                    params.push(integrator.TELEFONE.substring(0, 20));
                }
                if (integrator.EMAIL !== undefined) {
                    setClauses.push(`EMAIL = @${pIndex++}`);
                    params.push(integrator.EMAIL.substring(0, 50));
                }
                if (integrator.CONTATO !== undefined) {
                    setClauses.push(`CONTATO = @${pIndex++}`);
                    params.push(integrator.CONTATO.substring(0, 200));
                }
                if (integrator.OBS !== undefined) {
                    setClauses.push(`OBS = @${pIndex++}`);
                    params.push(integrator.OBS.substring(0, 200));
                }

                // Apenas faz o UPDATE se enviou algo pra atualizar além da UUID
                if (setClauses.length > 0) {
                    const updateSql = `
            UPDATE MLINTEGRADOR 
            SET ${setClauses.join(', ')} 
            WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @${pIndex})
          `;
                    params.push(integrator.UUIDINTEGRADOR);

                    await qr.query(updateSql, params);
                }

                // Faz o SELECT para retornar o IDINTEGRADOR
                const selectSql = `
          SELECT IDINTEGRADOR 
          FROM MLINTEGRADOR WITH(NOLOCK) 
          WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `;

                const resQuery = await qr.query(selectSql, [integrator.UUIDINTEGRADOR]);
                const idIntegradorBanco = resQuery && resQuery.length > 0 ? resQuery[0].IDINTEGRADOR : 0;

                // Monta o objeto final para a lista
                resultList.push({
                    IDINTEGRADOR: idIntegradorBanco,
                    NMINTEGRADOR: integrator.NMINTEGRADOR,
                    TELEFONE: integrator.TELEFONE,
                    EMAIL: integrator.EMAIL,
                    CONTATO: integrator.CONTATO,
                    OBS: integrator.OBS,
                    UUIDINTEGRADOR: integrator.UUIDINTEGRADOR
                });
            }

            await qr.commitTransaction();
            return resultList;

        } catch (error) {
            await qr.rollbackTransaction();
            throw error; // Repassa pro Controller tratar 400 ou 500
        } finally {
            await qr.release();
        }
    }

    async IntegratorDelete(uuidIntegrador: string): Promise<boolean> {
        if (!uuidIntegrador || uuidIntegrador.trim() === '') {
            throw new BadRequestException('O parâmetro UUIDINTEGRADOR é obrigatório.'); // EError400
        }

        try {
            const deleteSql = `
        DELETE FROM MLINTEGRADOR 
        WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0);
        
        SELECT @@ROWCOUNT AS QTD;
      `;

            const result = await this.dataSource.query(deleteSql, [uuidIntegrador]);
            const qtd = result && result.length > 0 ? result[0].QTD : 0;

            if (qtd === 0) {
                // EError204 - O NestJS suporta HttpException com HttpStatus 204
                throw new HttpException('Nenhum registro Encontrado.', HttpStatus.NO_CONTENT);
            }

            return true;

        } catch (error) {
            if (error instanceof HttpException) {
                throw error; // Repassa 400 ou 204
            }

            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new InternalServerErrorException(errorMessage);
        }
    }
}