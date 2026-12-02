import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { IntegratorUserInsertDto } from 'src/common/controllers/integrator/types/integrator-user-insert.dto';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { InjectDataSource } from "@nestjs/typeorm";
import { ISearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface';
import { IntegratorUserUpdateDto } from 'src/common/controllers/integrator/types/integrator-user-update.dto';
import { IntegratorUserQtdDto } from 'src/common/controllers/integrator/types/integrator-user-qtd.dtos';
import { IntegradorUserSearchDto, McmListIntegradorDto, UserComplDto } from 'src/common/controllers/integrator/types/integrator-user-search.dto';
import { IUserSearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-search.interface';

@Injectable()
export class IntegratorUserService {
    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource) { }

    async IntegratorUserInsert(payload: IntegratorUserInsertDto): Promise<IntegratorUserInsertDto[]> {
        const resultList = [];
        const { UUIDINTEGRADOR, USUARIO } = payload;

        try {
            // 1. Validar se o Integrador existe
            const integrador = await this.dataSource.query(
                `SELECT * FROM MLINTEGRADOR WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`,
                [UUIDINTEGRADOR]
            );

            if (!integrador || integrador.length === 0) {
                throw new BadRequestException('Integrador não localizado');
            }

            const idIntegrador = integrador[0].IDINTEGRADOR;

            // 2. Loop sobre os usuários
            for (const user of USUARIO) {
                let idUsuario = 0;

                // Validar se o usuário já existe
                const existingUser = await this.dataSource.query(
                    `SELECT IDUSUARIO FROM MLUSUARIO WHERE NMUSUARIO = @0 AND TELEFONE = @1`,
                    [user.NOME, user.TELEFONE]
                );

                if (existingUser && existingUser.length > 0) {
                    idUsuario = existingUser[0].IDUSUARIO;

                } else {
                    // Inserir novo usuário
                    const newGuid = uuidv4();

                    const insertResult = await this.dataSource.query(
                        `
            INSERT INTO MLUSUARIO (TELEFONE, NMUSUARIO, FLRECEIVEINCOMMONBOXES, FLCADEIRANTE, TOKEN, GUID, IDUSUARIOREST, IDREST)
            VALUES (@0, @1, @2, @3, 'INTEGRADOR', @4, 0, 5);
            SELECT SCOPE_IDENTITY() AS ID;
            `,
                        [
                            user.TELEFONE,
                            user.NOME,
                            user.FLRECEIVEINCOMMONBOXES || 0,
                            user.FLCADEIRANTE || 0,
                            newGuid
                        ]
                    );

                    idUsuario = insertResult[0].ID;
                }

                if (idUsuario === 0) continue;

                // 3. Vincular Integrador ao Usuário (se já não estiver vinculado)
                const link = await this.dataSource.query(
                    `SELECT 1 FROM MLUSUARIO_MLINTEGRADOR WHERE IDINTEGRADOR = @0 AND IDUSUARIO = @1`,
                    [idIntegrador, idUsuario]
                );

                if (!link || link.length === 0) {
                    await this.dataSource.query(
                        `INSERT INTO MLUSUARIO_MLINTEGRADOR (IDINTEGRADOR, IDUSUARIO) VALUES (@0, @1)`,
                        [idIntegrador, idUsuario]
                    );
                }

                // 4. Retornar os dados do usuário atualizado
                const finalUser = await this.dataSource.query(
                    `SELECT NMUSUARIO, TELEFONE, UUIDUSUARIO, FLCADEIRANTE, FLRECEIVEINCOMMONBOXES 
           FROM MLUSUARIO WHERE IDUSUARIO = @0`,
                    [idUsuario]
                );

                if (finalUser && finalUser.length > 0) {
                    const u = finalUser[0];

                    resultList.push({
                        NOME: u.NMUSUARIO,
                        TELEFONE: u.TELEFONE,
                        UUIDUSUARIO: u.UUIDUSUARIO,
                        FLCADEIRANTE: u.FLCADEIRANTE,
                        FLRECEIVEINCOMMONBOXES: u.FLRECEIVEINCOMMONBOXES
                    });
                }
            }

            return resultList;

        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new InternalServerErrorException(errorMessage);
        }
    }

    async IntegratorUserUpdate(payload: IntegratorUserUpdateDto): Promise<IntegratorUserUpdateDto> {

        try {
            // 2. Busca o Usuário
            const userResult = await this.dataSource.query(
                `SELECT IDUSUARIO 
         FROM MLUSUARIO WITH(NOLOCK)
         WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`,
                [payload.UUIDUSUARIO]
            );

            if (!userResult || userResult.length === 0) {
                throw new BadRequestException('Usuario não localizado');
            }

            const idUsuario = userResult[0].IDUSUARIO;

            // 3. Atualiza o Usuário
            await this.dataSource.query(
                `UPDATE MLUSUARIO SET 
           NMUSUARIO = @0, 
           FLRECEIVEINCOMMONBOXES = @1, 
           FLCADEIRANTE = @2, 
           TELEFONE = @3, 
           IDUSUARIOREST = 0, 
           IDREST = 5 
         WHERE IDUSUARIO = @4`,
                [
                    payload.NOME,
                    payload.FLRECEIVEINCOMMONBOXES,
                    payload.FLCADEIRANTE,
                    payload.TELEFONE,
                    idUsuario
                ]
            );

            return payload;

        } catch (error) {
            // Se for um erro que nós mesmos disparamos (BadRequestException), repassamos diretamente
            if (error instanceof BadRequestException) {
                throw error;
            }

            // Captura erros do banco de dados (ex: Constraint violada, timeout) e converte em erro 500
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao atualizar usuário';
            throw new InternalServerErrorException(errorMessage);
        }
    }

    async IntegratorUserDelete(uuid: string): Promise<void> {
        // A query realiza o UPDATE e em seguida retorna quantas linhas foram afetadas
        const query = `
      UPDATE MLUSUARIO 
      SET STUSUARIO = 2, IDUSUARIOREST = 0, IDREST = 5 
      WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) 
        AND STUSUARIO <> 2;
        
      SELECT @@ROWCOUNT AS affected;
    `;

        try {
            const result = await this.dataSource.query(query, [uuid]);

            // Capturamos o valor do @@ROWCOUNT devolvido pelo SQL Server
            const affectedRows = result && result.length > 0 ? result[0].affected : 0;

            if (affectedRows === 0) {
                throw new BadRequestException('Usuário não localizado');
            }
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            const msg = error instanceof Error ? error.message : 'Erro desconhecido ao excluir usuário';
            throw new InternalServerErrorException(msg);
        }
    }

    async IntegratorUserQTD(payload: ISearchPayload): Promise<IntegratorUserQtdDto> {
        let baseSql = '';
        let whereString = '';

        const params = [payload.search];

        const SQL_CLIENTUSER = `
      SELECT COUNT(*) QTD FROM (
        SELECT DISTINCT  U.IDUSUARIO, U.NMUSUARIO, U.CPF, U.TELEFONE, U.EMAIL, U.TOKEN, U.OBS,
          CASE ISNULL(GU.STUSUARIO,0) WHEN 0 THEN 0 ELSE 2 END STUSUARIO, U.DTUPDATE, U.NICKNAME, 
          O.IDOWNER, O.CNPJ, O.RAZAOSOCIAL,
				  U.SENHA PSW, U.SYSTEMOP, U.VERSIONOP,
          U.FLCADEIRANTE, U.FLRECEIVEINCOMMONBOXES, U.UUIDUSUARIO
        FROM MLUSUARIO U
        JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO )
        JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
        JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
        JOIN MLOWNER O ON ( GRUS.IDOWNER = O.IDOWNER )
        JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA  )
        JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
        JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM )
        JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL )
        JOIN MLINTEGRADOR INTE ON ( INTE.IDINTEGRADOR = INS.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1)
    `;

        const SQL_CLIENTUSER_INTEGRADOR = `
      SELECT COUNT(DISTINCT U.IDUSUARIO) QTD
      FROM MLUSUARIO U
      JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO ) 
      JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO )
      JOIN MLUSUARIO_MLINTEGRADOR USIN ON ( USIN.IDUSUARIO = U.IDUSUARIO )
      JOIN MLINTEGRADOR INTE ON ( USIN.IDINTEGRADOR = INTE.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1)
    `;

        switch (payload.typeSearch) {
            case 0:
                baseSql = SQL_CLIENTUSER;
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, @0) IS NOT NULL 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, INTE.UUIDINTEGRADOR) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) ) A`;
                break;
            case 1:
                baseSql = SQL_CLIENTUSER;
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, @0) IS NOT NULL 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, INS.UUIDINSTALL) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) ) A`;
                break;
            case 2:
                baseSql = SQL_CLIENTUSER;
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, @0) IS NOT NULL 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, MCM.UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) ) A`;
                break;
            case 3:
                baseSql = SQL_CLIENTUSER_INTEGRADOR;
                // Diferente do Delphi original, aqui NÃO adicionamos o " ) A" no final
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, @0) IS NOT NULL 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, INTE.UUIDINTEGRADOR) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`;
                break;
            case 4:
                baseSql = SQL_CLIENTUSER_INTEGRADOR;
                // Diferente do Delphi original, aqui NÃO adicionamos o " ) A" no final
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND U.TELEFONE = @0`;
                break;
            default:
                throw new BadRequestException('Tipo de busca inválido (lType).');
        }

        const finalQuery = baseSql + whereString;

        try {
            const result = await this.dataSource.query(finalQuery, params);

            // O result do banco será um array de objetos. Ex: [ { QTD: 5 } ]
            const qtd = result && result.length > 0 ? result[0].QTD : 0;

            return { QTD: qtd };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro ao consultar quantidade de usuários';
            throw new InternalServerErrorException(errorMessage);
        }
    }

    async IntegratorUserSearch(payload: IUserSearchPayload): Promise<IntegradorUserSearchDto[]> {
        const resultList: IntegradorUserSearchDto[] = [];

        const SQL_CLIENTUSER = `
      SELECT DISTINCT GRUS.IDGRUPOUSUARIO, U.IDUSUARIO, U.NMUSUARIO, U.CPF, U.TELEFONE, U.EMAIL, U.TOKEN, U.OBS, 
        CASE ISNULL(GU.STUSUARIO,0) WHEN 0 THEN 0 ELSE 2 END AS STUSUARIO, U.DTUPDATE, U.NICKNAME, 
        O.IDOWNER, O.CNPJ, O.RAZAOSOCIAL, U.SENHA AS PSW, U.SYSTEMOP, U.VERSIONOP, 
        U.FLCADEIRANTE, U.FLRECEIVEINCOMMONBOXES, U.UUIDUSUARIO, ISNULL(MCM.FLBLOCKCADEIRANTE,0) AS FLBLOCKCADEIRANTE   
      FROM MLUSUARIO U 
      JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO ) 
      JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO ) 
      JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO ) 
      JOIN MLOWNER O ON ( GRUS.IDOWNER = O.IDOWNER ) 
      JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA  )  
      JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE ) 
      JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM ) 
      JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL ) 
      JOIN MLINTEGRADOR INTE ON ( INTE.IDINTEGRADOR = INS.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1)
    `;

        let whereString = '';

        // Note que os tipos 3, 4 e 5 no Delphi usavam a mesma query base (SQL_CLIENTUSER) devido a linhas comentadas
        switch (payload.typeSearch) {
            case 0:
            case 3:
                whereString = ` WHERE U.STUSUARIO <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 AND TRY_CONVERT(UNIQUEIDENTIFIER, INTE.UUIDINTEGRADOR) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) `;
                break;
            case 1:
                whereString = ` WHERE U.STUSUARIO <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 AND TRY_CONVERT(UNIQUEIDENTIFIER, INS.UUIDINSTALL) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) `;
                break;
            case 2:
                whereString = ` WHERE U.STUSUARIO <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 AND TRY_CONVERT(UNIQUEIDENTIFIER, MCM.UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) `;
                break;
            case 4:
                whereString = ` WHERE U.STUSUARIO <> 2 AND U.TELEFONE = @0 `;
                break;
            case 5:
                whereString = ` WHERE U.STUSUARIO <> 2 AND TRY_CONVERT(UNIQUEIDENTIFIER, U.UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) `;
                break;
            default:
                throw new Error('Tipo de busca inválido');
        }

        // Adiciona paginação (OFFSET / FETCH)
        whereString += ` ORDER BY U.NMUSUARIO OFFSET @1 ROWS FETCH NEXT @2 ROWS ONLY`;
        const finalSql = SQL_CLIENTUSER + whereString;

        // 1. Busca os Usuários
        const users = await this.dataSource.query(finalSql, [payload.search, payload.offset, payload.qtd]);

        if (!users || users.length === 0) {
            return []; // Controller vai interpretar array vazio como 204 No Content
        }

        // 2. Loop principal de Usuários
        for (const u of users) {
            try {
                const clientUser = new IntegradorUserSearchDto();
                clientUser.IDUSUARIO = u.IDUSUARIO;
                clientUser.NMUSUARIO = u.NMUSUARIO;
                clientUser.TELEFONE = u.TELEFONE;
                clientUser.OBS = u.OBS;
                clientUser.PSW = u.PSW;
                clientUser.SYSTEMOP = u.SYSTEMOP;
                clientUser.VERSIONOP = u.VERSIONOP;
                clientUser.STUSUARIO = u.STUSUARIO;
                clientUser.NICKNAME = u.NICKNAME;
                clientUser.RECEIVEINCOMMONBOXES = u.FLRECEIVEINCOMMONBOXES;
                clientUser.UUIDUSUARIO = u.UUIDUSUARIO;

                // Regra de Cadeirante
                clientUser.CADEIRANTE = (u.FLBLOCKCADEIRANTE === 1) ? 0 : u.FLCADEIRANTE;

                clientUser.MCMLIST = [];

                // 3. Busca lista de MCMs do Usuário
                const SQL_MCMLIST = `
          SELECT DISTINCT MCM.IDMCM, MCM.DSMCM, MCM.UUIDMCM, GU.FLUSERADM, INS.UUIDINSTALL, INTE.IDINTEGRADOR, 
            INTE.UUIDINTEGRADOR, GU.UUIDUSUARIOMCM, UE.UUIDENDERECODUSUARIOMCM, E.IDENDERECO, E.IDCIDADE, 
            E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP, C.DSCIDADE, UF.IDUF, UF.UF, INS.IDSITE, INS.DSINSTALL 
          FROM MLUSUARIO U 
          JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO ) 
          JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO ) 
          JOIN MLOWNER O ON ( GRUS.IDOWNER = O.IDOWNER ) 
          JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA  ) 
          JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE ) 
          JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM ) 
          JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = MCM.IDMCM ) 
          JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO ) 
          JOIN MLCIDADE C ON ( E.IDCIDADE = C.IDCIDADE ) 
          JOIN MLUF UF On ( C.IDUF = UF.IDUF ) 
          JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL ) 
          JOIN MLINTEGRADOR INTE ON ( INTE.IDINTEGRADOR = INS.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1)  
          WHERE U.IDUSUARIO = @0 AND GRUS.IDGRUPOUSUARIO = @1 AND ISNULL(GU.STUSUARIO,0) = 0
        `;
                const mcms = await this.dataSource.query(SQL_MCMLIST, [u.IDUSUARIO, u.IDGRUPOUSUARIO]);

                for (const m of mcms) {
                    const mcmList = new McmListIntegradorDto();
                    mcmList.IDMCM = m.IDMCM;
                    mcmList.DSMCM = m.DSMCM;
                    mcmList.FLUSERADM = m.FLUSERADM;
                    mcmList.IDENDERECO = m.IDENDERECO;
                    mcmList.LOGRADOURO = m.LOGRADOURO;
                    mcmList.NUMERO = m.NUMERO;
                    mcmList.BAIRRO = m.BAIRRO;
                    mcmList.CEP = m.CEP;
                    mcmList.DSCIDADE = m.DSCIDADE;
                    mcmList.UF = m.UF;
                    mcmList.IDSITE = m.IDSITE;
                    mcmList.DSINSTALL = m.DSINSTALL;
                    mcmList.UUIDINSTALL = m.UUIDINSTALL;
                    mcmList.UUIDINTEGRADOR = m.UUIDINTEGRADOR;
                    mcmList.UUIDMCM = m.UUIDMCM;

                    // Regra de Integrador (IDs: 6,7,8,10,12)
                    if ([6, 7, 8, 10, 12].includes(m.IDINTEGRADOR)) {
                        mcmList.UUIDUSUARIOMCM = m.UUIDUSUARIOMCM;
                    } else {
                        mcmList.UUIDUSUARIOMCM = m.UUIDENDERECODUSUARIOMCM;
                    }

                    mcmList.ENDECOMPL = [];

                    // 4. Busca Complementos
                    const SQL_COMPL = `
            SELECT C.IDCOMPLEMENTO, C.IDENDERECO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO, 
                   TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, C.UUIDCOMPLEMENTO 
            FROM MLCOMPLEMENTO C 
            JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO ) 
            WHERE C.IDENDERECO = @0
          `;
                    let complements = await this.dataSource.query(SQL_COMPL, [m.IDENDERECO]);

                    // Fallback se complemento vier vazio
                    if (!complements || complements.length === 0) {
                        const SQL_CLIENTCOMPLMCM = `
              SELECT DISTINCT MC.IDTIPOCOMPLEMENTO, MT.DSCOMPLEMENTO 
              FROM MLMCM_MLTIPOCOMPLEMENTO MC 
              JOIN MLTIPOCOMPLEMENTO MT ON ( MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO ) 
              JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT ON ( MCMT.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO ) 
              WHERE MCMT.IDMCM = @0
            `;
                        complements = await this.dataSource.query(SQL_CLIENTCOMPLMCM, [m.IDMCM]);

                        for (const c of complements) {
                            const comp = new UserComplDto();
                            comp.IDTIPOCOMPLEMENTO = c.IDTIPOCOMPLEMENTO;
                            comp.DSCOMPLEMENTO = c.DSCOMPLEMENTO;
                            mcmList.ENDECOMPL.push(comp);
                        }
                    } else {
                        for (const c of complements) {
                            const comp = new UserComplDto();
                            comp.IDCOMPLEMENTO = c.IDCOMPLEMENTO;
                            comp.IDENDERECO = c.IDENDERECO;
                            comp.IDTIPOCOMPLEMENTO = c.IDTIPOCOMPLEMENTO;
                            comp.VLCOMPLEMENTO = c.VLCOMPLEMENTO;
                            comp.DSCOMPLEMENTO = c.DSCOMPLEMENTO;
                            comp.UUIDTIPOCOMPLEMENTO = c.UUIDTIPOCOMPLEMENTO;
                            comp.UUIDCOMPLEMENTO = c.UUIDCOMPLEMENTO;
                            mcmList.ENDECOMPL.push(comp);
                        }
                    }

                    clientUser.MCMLIST.push(mcmList);
                }

                resultList.push(clientUser);

            } catch (err) {

                const msg = err instanceof Error ? err.message : String(err);
                console.log(`IntegratorUserSearch: Ocorreu o seguinte erro: ${msg}`);

                // O `return` interrompe o loop e retorna apenas o que já foi montado até o momento do erro
                return resultList;
            }
        }

        return resultList;
    }
}