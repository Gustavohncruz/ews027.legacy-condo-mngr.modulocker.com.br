"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegratorUserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const uuid_1 = require("uuid");
const database_con_names_1 = require("../../../constants/database-con-names");
const typeorm_2 = require("@nestjs/typeorm");
const integrator_user_search_dto_1 = require("../../../controllers/integrator/types/integrator-user-search.dto");
let IntegratorUserService = class IntegratorUserService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async IntegratorUserInsert(payload) {
        const resultList = [];
        const { UUIDINTEGRADOR, USUARIO } = payload;
        try {
            const integrador = await this.dataSource.query(`SELECT * FROM MLINTEGRADOR WHERE UUIDINTEGRADOR = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`, [UUIDINTEGRADOR]);
            if (!integrador || integrador.length === 0) {
                throw new common_1.BadRequestException('Integrador não localizado');
            }
            const idIntegrador = integrador[0].IDINTEGRADOR;
            for (const user of USUARIO) {
                let idUsuario = 0;
                const existingUser = await this.dataSource.query(`SELECT IDUSUARIO FROM MLUSUARIO WHERE NMUSUARIO = @0 AND TELEFONE = @1`, [user.NOME, user.TELEFONE]);
                if (existingUser && existingUser.length > 0) {
                    idUsuario = existingUser[0].IDUSUARIO;
                }
                else {
                    const newGuid = (0, uuid_1.v4)();
                    const insertResult = await this.dataSource.query(`
            INSERT INTO MLUSUARIO (TELEFONE, NMUSUARIO, FLRECEIVEINCOMMONBOXES, FLCADEIRANTE, TOKEN, GUID, IDUSUARIOREST, IDREST)
            VALUES (@0, @1, @2, @3, 'INTEGRADOR', @4, 0, 5);
            SELECT SCOPE_IDENTITY() AS ID;
            `, [
                        user.TELEFONE,
                        user.NOME,
                        user.FLRECEIVEINCOMMONBOXES || 0,
                        user.FLCADEIRANTE || 0,
                        newGuid
                    ]);
                    idUsuario = insertResult[0].ID;
                }
                if (idUsuario === 0)
                    continue;
                const link = await this.dataSource.query(`SELECT 1 FROM MLUSUARIO_MLINTEGRADOR WHERE IDINTEGRADOR = @0 AND IDUSUARIO = @1`, [idIntegrador, idUsuario]);
                if (!link || link.length === 0) {
                    await this.dataSource.query(`INSERT INTO MLUSUARIO_MLINTEGRADOR (IDINTEGRADOR, IDUSUARIO) VALUES (@0, @1)`, [idIntegrador, idUsuario]);
                }
                const finalUser = await this.dataSource.query(`SELECT NMUSUARIO, TELEFONE, UUIDUSUARIO, FLCADEIRANTE, FLRECEIVEINCOMMONBOXES 
           FROM MLUSUARIO WHERE IDUSUARIO = @0`, [idUsuario]);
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
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
            throw new common_1.InternalServerErrorException(errorMessage);
        }
    }
    async IntegratorUserUpdate(payload) {
        try {
            const userResult = await this.dataSource.query(`SELECT IDUSUARIO 
         FROM MLUSUARIO WITH(NOLOCK)
         WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`, [payload.UUIDUSUARIO]);
            if (!userResult || userResult.length === 0) {
                throw new common_1.BadRequestException('Usuario não localizado');
            }
            const idUsuario = userResult[0].IDUSUARIO;
            await this.dataSource.query(`UPDATE MLUSUARIO SET 
           NMUSUARIO = @0, 
           FLRECEIVEINCOMMONBOXES = @1, 
           FLCADEIRANTE = @2, 
           TELEFONE = @3, 
           IDUSUARIOREST = 0, 
           IDREST = 5 
         WHERE IDUSUARIO = @4`, [
                payload.NOME,
                payload.FLRECEIVEINCOMMONBOXES,
                payload.FLCADEIRANTE,
                payload.TELEFONE,
                idUsuario
            ]);
            return payload;
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao atualizar usuário';
            throw new common_1.InternalServerErrorException(errorMessage);
        }
    }
    async IntegratorUserDelete(uuid) {
        const query = `
      UPDATE MLUSUARIO 
      SET STUSUARIO = 2, IDUSUARIOREST = 0, IDREST = 5 
      WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0) 
        AND STUSUARIO <> 2;
        
      SELECT @@ROWCOUNT AS affected;
    `;
        try {
            const result = await this.dataSource.query(query, [uuid]);
            const affectedRows = result && result.length > 0 ? result[0].affected : 0;
            if (affectedRows === 0) {
                throw new common_1.BadRequestException('Usuário não localizado');
            }
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            const msg = error instanceof Error ? error.message : 'Erro desconhecido ao excluir usuário';
            throw new common_1.InternalServerErrorException(msg);
        }
    }
    async IntegratorUserQTD(payload) {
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
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND ISNULL(GU.STUSUARIO, 0) = 0 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, @0) IS NOT NULL 
                        AND TRY_CONVERT(UNIQUEIDENTIFIER, INTE.UUIDINTEGRADOR) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`;
                break;
            case 4:
                baseSql = SQL_CLIENTUSER_INTEGRADOR;
                whereString = ` WHERE ISNULL(U.STUSUARIO, 0) <> 2 AND U.TELEFONE = @0`;
                break;
            default:
                throw new common_1.BadRequestException('Tipo de busca inválido (lType).');
        }
        const finalQuery = baseSql + whereString;
        try {
            const result = await this.dataSource.query(finalQuery, params);
            const qtd = result && result.length > 0 ? result[0].QTD : 0;
            return { QTD: qtd };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro ao consultar quantidade de usuários';
            throw new common_1.InternalServerErrorException(errorMessage);
        }
    }
    async IntegratorUserSearch(payload) {
        const resultList = [];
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
        whereString += ` ORDER BY U.NMUSUARIO OFFSET @1 ROWS FETCH NEXT @2 ROWS ONLY`;
        const finalSql = SQL_CLIENTUSER + whereString;
        const users = await this.dataSource.query(finalSql, [payload.search, payload.offset, payload.qtd]);
        if (!users || users.length === 0) {
            return [];
        }
        for (const u of users) {
            try {
                const clientUser = new integrator_user_search_dto_1.IntegradorUserSearchDto();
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
                clientUser.CADEIRANTE = (u.FLBLOCKCADEIRANTE === 1) ? 0 : u.FLCADEIRANTE;
                clientUser.MCMLIST = [];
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
                    const mcmList = new integrator_user_search_dto_1.McmListIntegradorDto();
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
                    if ([6, 7, 8, 10, 12].includes(m.IDINTEGRADOR)) {
                        mcmList.UUIDUSUARIOMCM = m.UUIDUSUARIOMCM;
                    }
                    else {
                        mcmList.UUIDUSUARIOMCM = m.UUIDENDERECODUSUARIOMCM;
                    }
                    mcmList.ENDECOMPL = [];
                    const SQL_COMPL = `
            SELECT C.IDCOMPLEMENTO, C.IDENDERECO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO, 
                   TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, C.UUIDCOMPLEMENTO 
            FROM MLCOMPLEMENTO C 
            JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO ) 
            WHERE C.IDENDERECO = @0
          `;
                    let complements = await this.dataSource.query(SQL_COMPL, [m.IDENDERECO]);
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
                            const comp = new integrator_user_search_dto_1.UserComplDto();
                            comp.IDTIPOCOMPLEMENTO = c.IDTIPOCOMPLEMENTO;
                            comp.DSCOMPLEMENTO = c.DSCOMPLEMENTO;
                            mcmList.ENDECOMPL.push(comp);
                        }
                    }
                    else {
                        for (const c of complements) {
                            const comp = new integrator_user_search_dto_1.UserComplDto();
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
            }
            catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                console.log(`IntegratorUserSearch: Ocorreu o seguinte erro: ${msg}`);
                return resultList;
            }
        }
        return resultList;
    }
};
exports.IntegratorUserService = IntegratorUserService;
exports.IntegratorUserService = IntegratorUserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], IntegratorUserService);
//# sourceMappingURL=integrator-user.service.js.map