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
exports.IntegratorUserMcmService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const uuid_1 = require("uuid");
const database_con_names_1 = require("../../../constants/database-con-names");
const typeorm_2 = require("@nestjs/typeorm");
const integrator_user_mcm_dto_1 = require("../../../controllers/integrator/types/integrator-user-mcm.dto");
const integrator_update_user_mcm_dto_1 = require("../../../controllers/integrator/types/integrator-update-user-mcm.dto");
let IntegratorUserMcmService = class IntegratorUserMcmService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async IntegratorAddUserToMCM(payload) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const mcmResult = await queryRunner.query(`
        SELECT DISTINCT 
          M.IDMCM, M.DSMCM, GR.IDGRUPOUSUARIO, INTE.IDINTEGRADOR, INTE.NMINTEGRADOR,
          E.IDENDERECO, E.IDCIDADE, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP
        FROM MLMCM M 
        JOIN MLENDERECO E ON (E.IDENDERECO = M.IDENDERECO) 
        JOIN MLMODULE MD ON (M.IDMCM = MD.IDMCM) 
        JOIN MLUNIDADELOGICA UL ON (UL.IDMODULE = MD.IDMODULE) 
        JOIN MLGRUPOUSUARIO GR ON (GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
        JOIN MLINSTALL I ON (M.IDINSTALL = I.IDINSTALL) 
        JOIN MLINTEGRADOR INTE ON (INTE.IDINTEGRADOR = I.IDINTEGRADOR)
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [payload.UUIDMCM]);
            if (!mcmResult || mcmResult.length === 0) {
                throw new Error('MCM não localizado');
            }
            const mcm = mcmResult[0];
            const IDINTEGRADOR = mcm.IDINTEGRADOR;
            let resultObj;
            if ([6, 7, 8, 10, 11, 12].includes(IDINTEGRADOR)) {
                resultObj = await this.addUserToMCMAntigo(payload, mcm, queryRunner);
            }
            else {
                resultObj = await this.addUserToMCMNovo(payload, mcm, queryRunner);
            }
            await queryRunner.commitTransaction();
            return resultObj;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async IntegratorUpdateUserToMCM(payload) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const userResult = await queryRunner.query(`
        SELECT IDUSUARIO 
        FROM MLUSUARIO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [payload.UUIDUSUARIO]);
            if (!userResult || userResult.length === 0) {
                throw new Error('Usuario não localizado');
            }
            const IDUSUARIO = userResult[0].IDUSUARIO;
            const mcmResult = await queryRunner.query(`
        SELECT DISTINCT M.IDMCM 
        FROM MLMCM M 
        JOIN MLENDERECO E ON (E.IDENDERECO = M.IDENDERECO) 
        JOIN MLMODULE MD ON (M.IDMCM = MD.IDMCM) 
        JOIN MLUNIDADELOGICA UL ON (UL.IDMODULE = MD.IDMODULE) 
        JOIN MLGRUPOUSUARIO GR ON (GR.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [payload.UUIDMCM]);
            if (!mcmResult || mcmResult.length === 0) {
                throw new Error('MCM não localizado');
            }
            if (!payload.COMPLEMENTO || payload.COMPLEMENTO.length === 0) {
                throw new Error('Nenhum complemento informado para atualização.');
            }
            const firstUuidCompl = payload.COMPLEMENTO[0].UUIDCOMPLEMENTO ||
                payload.COMPLEMENTO[0].UUIDTIPOCOMPLEMENTO;
            const endResult = await queryRunner.query(`
        SELECT IDENDERECO 
        FROM MLCOMPLEMENTO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDCOMPLEMENTO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [firstUuidCompl]);
            let IDENDERECO = 0;
            if (endResult && endResult.length > 0) {
                IDENDERECO = endResult[0].IDENDERECO;
            }
            for (const compl of payload.COMPLEMENTO) {
                const uuidCompl = compl.UUIDCOMPLEMENTO || compl.UUIDTIPOCOMPLEMENTO;
                await queryRunner.query(`
          UPDATE MLCOMPLEMENTO 
          SET VLCOMPLEMENTO = @0, IDUSUARIOREST = 0, IDREST = 7 
          WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDCOMPLEMENTO) = TRY_CONVERT(UNIQUEIDENTIFIER, @1)
          `, [compl.VLCOMPLEMENTO, uuidCompl]);
            }
            const resultCompls = await queryRunner.query(`
        SELECT CP.UUIDCOMPLEMENTO, CP.VLCOMPLEMENTO, TPC.DSCOMPLEMENTO 
        FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
        JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
        JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
        JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
        JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
        JOIN MLUSUARIO US ON (GRUS.IDUSUARIO = US.IDUSUARIO) 
        JOIN MLUSUARIO_MLENDERECO USEN ON (USEN.IDUSUARIO = US.IDUSUARIO AND USEN.IDMCM = MCM.IDMCM) 
        JOIN MLENDERECO EN ON (EN.IDENDERECO = USEN.IDENDERECO) 
        JOIN MLCOMPLEMENTO CP ON (CP.IDENDERECO = EN.IDENDERECO)  
        JOIN MLTIPOCOMPLEMENTO TPC ON (CP.IDTIPOCOMPLEMENTO = TPC.IDTIPOCOMPLEMENTO) 
        WHERE USEN.IDENDERECO = @0
        `, [IDENDERECO]);
            const returnObj = new integrator_update_user_mcm_dto_1.IntegradorUpdateUserToMcmDto();
            returnObj.UUIDUSUARIOMCM = payload.UUIDUSUARIOMCM;
            returnObj.UUIDUSUARIO = payload.UUIDUSUARIO;
            returnObj.UUIDMCM = payload.UUIDMCM;
            returnObj.COMPLEMENTO = [];
            for (const rc of resultCompls) {
                const comp = new integrator_update_user_mcm_dto_1.UpdateUserComplementoDto();
                comp.UUIDCOMPLEMENTO = rc.UUIDCOMPLEMENTO;
                comp.VLCOMPLEMENTO = rc.VLCOMPLEMENTO;
                comp.DSCOMPLEMENTO = rc.DSCOMPLEMENTO;
                returnObj.COMPLEMENTO.push(comp);
            }
            await queryRunner.query(`
        DECLARE @pTPTASK INT = 1;
        DECLARE @pSTTASK INT = 0;
        DECLARE @pIDUSUARIO INT = @0;
        DECLARE @pOBS VARCHAR(100) = 'REST TClientUserNewDest.UpdateComplement';
        
        INSERT INTO MLTASKTRAY (TPTASK, STTASK, IDUSUARIO, DTTASK, OBS) 
        VALUES (@pTPTASK, @pSTTASK, @pIDUSUARIO, GETUTCDATE(), @pOBS);
        `, [IDUSUARIO]);
            await queryRunner.commitTransaction();
            return returnObj;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async IntegratorUserToMcmDelete(uuidUsuarioMCM) {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction();
        try {
            const enderecoResult = await qr.query(`
        SELECT IDMCM, IDUSUARIO 
        FROM MLUSUARIO_MLENDERECO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDENDERECODUSUARIOMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [uuidUsuarioMCM]);
            let affectedRows = 0;
            if (!enderecoResult || enderecoResult.length === 0) {
                const sqlUpdateAntigo = `
          UPDATE MLGRUPOUSUARIO_MLUSUARIO 
          SET STUSUARIO = 2, IDUSUARIOREST = 0, IDREST = 7 
          FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
          JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
          JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
          JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
          JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
          WHERE TRY_CONVERT(UNIQUEIDENTIFIER, GRUS.UUIDUSUARIOMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0);
          
          SELECT @@ROWCOUNT AS affected;
        `;
                const updateResult = await qr.query(sqlUpdateAntigo, [uuidUsuarioMCM]);
                affectedRows =
                    updateResult && updateResult.length > 0 ? updateResult[0].affected : 0;
            }
            else {
                const { IDMCM, IDUSUARIO } = enderecoResult[0];
                const sqlUpdateNovo = `
          UPDATE MLGRUPOUSUARIO_MLUSUARIO 
          SET STUSUARIO = 2, IDUSUARIOREST = 0, IDREST = 7 
          FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
          JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
          JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
          JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
          JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
          WHERE MCM.IDMCM = @0 AND GRUS.IDUSUARIO = @1;
          
          SELECT @@ROWCOUNT AS affected;
        `;
                const updateResult = await qr.query(sqlUpdateNovo, [IDMCM, IDUSUARIO]);
                affectedRows =
                    updateResult && updateResult.length > 0 ? updateResult[0].affected : 0;
            }
            if (affectedRows === 0) {
                throw new Error('Associação não localizada');
            }
            await qr.commitTransaction();
        }
        catch (error) {
            await qr.rollbackTransaction();
            throw error;
        }
        finally {
            await qr.release();
        }
    }
    async addUserToMCMAntigo(payload, mcm, qr) {
        const userResult = await qr.query(`
      SELECT U.IDUSUARIO, U.TELEFONE, U.NMUSUARIO, U.FLRECEIVEINCOMMONBOXES, U.FLCADEIRANTE, U.COMPLEMENTO  
      FROM MLUSUARIO U 
      WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
      `, [payload.UUIDUSUARIO]);
        if (!userResult || userResult.length === 0) {
            throw new Error('Usuario não localizado');
        }
        const user = userResult[0];
        let IDUSUARIO = user.IDUSUARIO;
        const intUserResult = await qr.query(`SELECT IDUSUARIO FROM MLUSUARIO_MLINTEGRADOR WHERE IDINTEGRADOR = @0 AND IDUSUARIO = @1`, [mcm.IDINTEGRADOR, IDUSUARIO]);
        if (!intUserResult || intUserResult.length === 0) {
            await qr.query(`INSERT INTO MLUSUARIO_MLINTEGRADOR (IDINTEGRADOR, IDUSUARIO) VALUES (@0, @1)`, [mcm.IDINTEGRADOR, IDUSUARIO]);
        }
        const mcmCompls = await qr.query(`
      SELECT MTC.*, T.DSCOMPLEMENTO, UUIDTIPOCOMPLEMENTO 
      FROM MLMCM_MLTIPOCOMPLEMENTO MTC 
      JOIN MLTIPOCOMPLEMENTO T ON MTC.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO 
      WHERE IDMCM = @0 
      ORDER BY ORDEM
      `, [mcm.IDMCM]);
        if (mcmCompls.length !== payload.COMPLEMENTO.length) {
            throw new Error('Quantidade incorreta de complementos informada.');
        }
        const validUUIDs = mcmCompls.map((c) => c.UUIDTIPOCOMPLEMENTO.toLowerCase());
        for (const compl of payload.COMPLEMENTO) {
            const uuidEnviado = (compl.UUIDCOMPLEMENTO ||
                compl.UUIDTIPOCOMPLEMENTO ||
                '').toLowerCase();
            if (!validUUIDs.includes(uuidEnviado)) {
                throw new Error('Complemento informado não é utilizado por esse Modulocker.');
            }
        }
        let newComplemento = '';
        const mappedComplements = [];
        for (const compl of payload.COMPLEMENTO) {
            const uuidEnviado = compl.UUIDCOMPLEMENTO || compl.UUIDTIPOCOMPLEMENTO;
            const tcResult = await qr.query(`
        SELECT IDTIPOCOMPLEMENTO, DSCOMPLEMENTO 
        FROM MLTIPOCOMPLEMENTO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDTIPOCOMPLEMENTO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [uuidEnviado]);
            if (tcResult.length > 0) {
                mappedComplements.push({
                    ...compl,
                    IDTIPOCOMPLEMENTO: tcResult[0].IDTIPOCOMPLEMENTO,
                });
                newComplemento += `${tcResult[0].DSCOMPLEMENTO} : ${compl.VLCOMPLEMENTO} `;
            }
        }
        let IDENDERECO = 0;
        let compl_exists = false;
        if (mcm.IDINTEGRADOR !== 8) {
            if (!user.COMPLEMENTO) {
                await qr.query(`UPDATE MLUSUARIO SET COMPLEMENTO = @0, IDUSUARIOREST = 0, IDREST = 7 WHERE IDUSUARIO = @1`, [newComplemento, IDUSUARIO]);
            }
            else {
                const telUserResult = await qr.query(`SELECT IDUSUARIO FROM MLUSUARIO WHERE TELEFONE = @0`, [user.TELEFONE]);
                if (!telUserResult || telUserResult.length === 0) {
                    throw new Error('Usuario não localizado');
                }
                const mcmTelUser = await qr.query(`
          SELECT U.IDUSUARIO 
          FROM MLUSUARIO U 
          JOIN MLUSUARIO_MLENDERECO UE ON (U.IDUSUARIO = UE.IDUSUARIO AND UE.IDMCM = @0) 
          WHERE U.TELEFONE = @1
          `, [mcm.IDMCM, user.TELEFONE]);
                if (!mcmTelUser || mcmTelUser.length === 0) {
                    if (user.TELEFONE.length < 10) {
                        throw new Error('Telefone Invalido');
                    }
                    const insertUser = await qr.query(`
            INSERT INTO MLUSUARIO (TELEFONE, NMUSUARIO, FLRECEIVEINCOMMONBOXES, FLCADEIRANTE, TOKEN, GUID, COMPLEMENTO, IDUSUARIOREST, IDREST) 
            VALUES (@0, @1, @2, @3, 'INTEGRADOR', @4, @5, 0, 1); 
            SELECT SCOPE_IDENTITY() AS ID;
            `, [
                        user.TELEFONE,
                        user.NMUSUARIO || 'SEU NOME',
                        user.FLRECEIVEINCOMMONBOXES,
                        user.FLCADEIRANTE,
                        (0, uuid_1.v4)(),
                        newComplemento,
                    ]);
                    IDUSUARIO = insertUser[0].ID;
                }
                else {
                    IDUSUARIO = mcmTelUser[0].IDUSUARIO;
                }
            }
        }
        if (mcm.IDINTEGRADOR !== 9) {
            const endResult = await qr.query(`SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0 AND IDMCM = @1`, [IDUSUARIO, mcm.IDMCM]);
            if (endResult && endResult.length > 0) {
                IDENDERECO = endResult[0].IDENDERECO;
                await qr.query(`
          UPDATE MLGRUPOUSUARIO_MLUSUARIO 
          SET STUSUARIO = 0, IDUSUARIOREST = 0, IDREST = 7 
          FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
          JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
          JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
          JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
          JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
          WHERE GRUS.IDUSUARIO = @0 AND MCM.IDMCM = @1
          `, [IDUSUARIO, mcm.IDMCM]);
            }
        }
        else {
            const queryParams = [IDUSUARIO, mcm.IDMCM];
            const conditions = mappedComplements
                .map((c) => {
                const tipoParamIndex = queryParams.length;
                queryParams.push(c.IDTIPOCOMPLEMENTO);
                const valorParamIndex = queryParams.length;
                queryParams.push(c.VLCOMPLEMENTO);
                return `(C.IDTIPOCOMPLEMENTO = @${tipoParamIndex} AND C.VLCOMPLEMENTO = @${valorParamIndex})`;
            })
                .join(' OR ');
            const sqlExists = `
        SELECT C.IDENDERECO 
        FROM MLUSUARIO_MLENDERECO UE 
        JOIN MLCOMPLEMENTO C ON UE.IDENDERECO = C.IDENDERECO 
        WHERE IDUSUARIO = @0 AND IDMCM = @1 AND (${conditions})
      `;
            const existsResult = await qr.query(sqlExists, queryParams);
            if (existsResult && existsResult.length > 0) {
                compl_exists = existsResult.length === mappedComplements.length;
            }
        }
        if (!compl_exists) {
            if (IDENDERECO === 0) {
                const insertEnd = await qr.query(`
          INSERT INTO MLENDERECO (LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE) 
          VALUES (@0, @1, @2, @3, @4);
          SELECT SCOPE_IDENTITY() AS ID;
          `, [mcm.LOGRADOURO, mcm.NUMERO, mcm.BAIRRO, mcm.CEP, mcm.IDCIDADE]);
                IDENDERECO = insertEnd[0].ID;
            }
            const endUserExists = await qr.query(`SELECT IDUSUARIO FROM MLUSUARIO_MLENDERECO WHERE IDENDERECO = @0 AND IDUSUARIO = @1 AND IDMCM = @2`, [IDENDERECO, IDUSUARIO, mcm.IDMCM]);
            if (!endUserExists || endUserExists.length === 0) {
                await qr.query(`INSERT INTO MLUSUARIO_MLENDERECO (IDENDERECO, IDUSUARIO, IDMCM) VALUES (@0, @1, @2)`, [IDENDERECO, IDUSUARIO, mcm.IDMCM]);
            }
            for (const compl of mappedComplements) {
                const complExists = await qr.query(`SELECT IDCOMPLEMENTO FROM MLCOMPLEMENTO WHERE IDENDERECO = @0 AND IDTIPOCOMPLEMENTO = @1`, [IDENDERECO, compl.IDTIPOCOMPLEMENTO]);
                if (!complExists || complExists.length === 0) {
                    await qr.query(`INSERT INTO MLCOMPLEMENTO (IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, IDUSUARIOREST, IDREST) VALUES (@0, @1, @2, 0, 7)`, [IDENDERECO, compl.IDTIPOCOMPLEMENTO, compl.VLCOMPLEMENTO]);
                }
                else {
                    await qr.query(`UPDATE MLCOMPLEMENTO SET VLCOMPLEMENTO = @0, IDUSUARIOREST = 0, IDREST = 7 WHERE IDENDERECO = @1 AND IDTIPOCOMPLEMENTO = @2`, [compl.VLCOMPLEMENTO, IDENDERECO, compl.IDTIPOCOMPLEMENTO]);
                }
            }
        }
        const grusExists = await qr.query(`SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDGRUPOUSUARIO = @0 AND IDUSUARIO = @1`, [mcm.IDGRUPOUSUARIO, IDUSUARIO]);
        if (!grusExists || grusExists.length === 0) {
            await qr.query(`INSERT INTO MLGRUPOUSUARIO_MLUSUARIO (IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, IDUSUARIOREST, IDREST) VALUES (@0, @1, @2, 0, 7)`, [mcm.IDGRUPOUSUARIO, IDUSUARIO, payload.FLUSERADM || 0]);
        }
        const uuidResult = await qr.query(`SELECT UUIDUSUARIOMCM FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDGRUPOUSUARIO = @0 AND IDUSUARIO = @1`, [mcm.IDGRUPOUSUARIO, IDUSUARIO]);
        const UUIDUSUARIOMCM = uuidResult.length > 0 ? uuidResult[0].UUIDUSUARIOMCM : '';
        await qr.query(`
      DECLARE @pTPTASK INT = 1;
      DECLARE @pSTTASK INT = 0;
      DECLARE @pIDUSUARIO INT = @0;
      DECLARE @pOBS VARCHAR(100) = 'REST TClientUserNewDest.AddUserToMCMAntigo';
      
      INSERT INTO MLTASKTRAY (TPTASK, STTASK, IDUSUARIO, DTTASK, OBS) 
      VALUES (@pTPTASK, @pSTTASK, @pIDUSUARIO, GETUTCDATE(), @pOBS);
      `, [IDUSUARIO]);
        return this.buildReturnObject(IDUSUARIO, mcm.IDMCM, UUIDUSUARIOMCM, payload, qr, false);
    }
    async addUserToMCMNovo(payload, mcm, qr) {
        const userResult = await qr.query(`
      SELECT U.IDUSUARIO, U.TELEFONE, U.NMUSUARIO, U.FLRECEIVEINCOMMONBOXES, U.FLCADEIRANTE, U.COMPLEMENTO  
      FROM MLUSUARIO U 
      WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
      `, [payload.UUIDUSUARIO]);
        if (!userResult || userResult.length === 0) {
            throw new Error('Usuario não localizado');
        }
        const user = userResult[0];
        const IDUSUARIO = user.IDUSUARIO;
        if (user.TELEFONE.length < 10) {
            throw new Error('Telefone Invalido');
        }
        const intUserResult = await qr.query(`SELECT IDUSUARIO FROM MLUSUARIO_MLINTEGRADOR WHERE IDINTEGRADOR = @0 AND IDUSUARIO = @1`, [mcm.IDINTEGRADOR, IDUSUARIO]);
        if (!intUserResult || intUserResult.length === 0) {
            await qr.query(`INSERT INTO MLUSUARIO_MLINTEGRADOR (IDINTEGRADOR, IDUSUARIO) VALUES (@0, @1)`, [mcm.IDINTEGRADOR, IDUSUARIO]);
        }
        const mcmCompls = await qr.query(`
      SELECT MTC.*, T.DSCOMPLEMENTO, UUIDTIPOCOMPLEMENTO 
      FROM MLMCM_MLTIPOCOMPLEMENTO MTC 
      JOIN MLTIPOCOMPLEMENTO T ON MTC.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO 
      WHERE IDMCM = @0 
      ORDER BY ORDEM
      `, [mcm.IDMCM]);
        if (mcmCompls.length !== payload.COMPLEMENTO.length) {
            throw new Error('Quantidade incorreta de complementos informada.');
        }
        const validUUIDs = mcmCompls.map((c) => (c.UUIDTIPOCOMPLEMENTO || '').toLowerCase());
        for (const compl of payload.COMPLEMENTO) {
            const uuidEnviado = (compl.UUIDCOMPLEMENTO ||
                compl.UUIDTIPOCOMPLEMENTO ||
                '').toLowerCase();
            if (!validUUIDs.includes(uuidEnviado)) {
                throw new Error('Complemento informado não é utilizado por esse Modulocker.');
            }
        }
        let lIncluir = false;
        let UUIDENDERECODUSUARIOMCM = '';
        let IDENDERECO = 0;
        const mappedComplements = [];
        for (const compl of payload.COMPLEMENTO) {
            const uuidEnviado = compl.UUIDCOMPLEMENTO || compl.UUIDTIPOCOMPLEMENTO;
            const tcResult = await qr.query(`
        SELECT IDTIPOCOMPLEMENTO 
        FROM MLTIPOCOMPLEMENTO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UUIDTIPOCOMPLEMENTO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [uuidEnviado]);
            if (tcResult && tcResult.length > 0) {
                mappedComplements.push({
                    ...compl,
                    IDTIPOCOMPLEMENTO: tcResult[0].IDTIPOCOMPLEMENTO,
                });
            }
            else {
                throw new Error('Tipo de complemento não encontrado na base de dados.');
            }
        }
        for (const compl of mappedComplements) {
            const sqlCompare = `
        SELECT U.IDUSUARIO, C.IDTIPOCOMPLEMENTO, T.DSCOMPLEMENTO, C.VLCOMPLEMENTO, UE.UUIDENDERECODUSUARIOMCM 
        FROM MLUSUARIO U 
        JOIN MLUSUARIO_MLENDERECO UE ON (U.IDUSUARIO = UE.IDUSUARIO AND UE.IDMCM = @0) 
        JOIN MLENDERECO E ON (UE.IDENDERECO = E.IDENDERECO) 
        JOIN MLCOMPLEMENTO C ON (C.IDENDERECO = E.IDENDERECO) 
        JOIN MLTIPOCOMPLEMENTO T ON (C.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO) 
        WHERE U.IDUSUARIO = @1 AND C.IDTIPOCOMPLEMENTO = @2 AND C.VLCOMPLEMENTO = @3
      `;
            const compareRes = await qr.query(sqlCompare, [
                mcm.IDMCM,
                IDUSUARIO,
                compl.IDTIPOCOMPLEMENTO,
                compl.VLCOMPLEMENTO,
            ]);
            if (!compareRes || compareRes.length === 0) {
                lIncluir = true;
                break;
            }
            UUIDENDERECODUSUARIOMCM = compareRes[0].UUIDENDERECODUSUARIOMCM;
            const allComplsInAddress = await qr.query(`
        SELECT C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO 
        FROM MLUSUARIO_MLENDERECO UE 
        JOIN MLCOMPLEMENTO C ON UE.IDENDERECO = C.IDENDERECO 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, UE.UUIDENDERECODUSUARIOMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
        `, [UUIDENDERECODUSUARIOMCM]);
            let countMatches = 0;
            for (const pCompl of mappedComplements) {
                const match = allComplsInAddress.find((ac) => ac.IDTIPOCOMPLEMENTO === pCompl.IDTIPOCOMPLEMENTO &&
                    ac.VLCOMPLEMENTO === pCompl.VLCOMPLEMENTO);
                if (match)
                    countMatches++;
            }
            if (countMatches === payload.COMPLEMENTO.length) {
                lIncluir = false;
                break;
            }
            else {
                lIncluir = true;
            }
        }
        let UUIDUSUARIOMCM = '';
        if (lIncluir) {
            const insertEnd = await qr.query(`
        INSERT INTO MLENDERECO (LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE) 
        VALUES (@0, @1, @2, @3, @4);
        SELECT SCOPE_IDENTITY() AS ID;
        `, [mcm.LOGRADOURO, mcm.NUMERO, mcm.BAIRRO, mcm.CEP, mcm.IDCIDADE]);
            IDENDERECO = insertEnd[0].ID;
            await qr.query(`INSERT INTO MLUSUARIO_MLENDERECO (IDENDERECO, IDUSUARIO, IDMCM) VALUES (@0, @1, @2)`, [IDENDERECO, IDUSUARIO, mcm.IDMCM]);
            for (const compl of mappedComplements) {
                await qr.query(`INSERT INTO MLCOMPLEMENTO (IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, IDUSUARIOREST, IDREST) VALUES (@0, @1, @2, 0, 7)`, [IDENDERECO, compl.IDTIPOCOMPLEMENTO, compl.VLCOMPLEMENTO]);
            }
            const grusExists = await qr.query(`SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDGRUPOUSUARIO = @0 AND IDUSUARIO = @1`, [mcm.IDGRUPOUSUARIO, IDUSUARIO]);
            if (!grusExists || grusExists.length === 0) {
                await qr.query(`INSERT INTO MLGRUPOUSUARIO_MLUSUARIO (IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, IDUSUARIOREST, IDREST) VALUES (@0, @1, @2, 0, 7)`, [mcm.IDGRUPOUSUARIO, IDUSUARIO, payload.FLUSERADM || 0]);
            }
            const uuidResult = await qr.query(`SELECT UUIDENDERECODUSUARIOMCM FROM MLUSUARIO_MLENDERECO WHERE IDENDERECO = @0 AND IDUSUARIO = @1 AND IDMCM = @2`, [IDENDERECO, IDUSUARIO, mcm.IDMCM]);
            UUIDUSUARIOMCM =
                uuidResult.length > 0 ? uuidResult[0].UUIDENDERECODUSUARIOMCM : '';
        }
        else {
            UUIDUSUARIOMCM = UUIDENDERECODUSUARIOMCM;
            if (mcm.IDINTEGRADOR !== 9) {
                await qr.query(`
          UPDATE MLGRUPOUSUARIO_MLUSUARIO 
          SET STUSUARIO = 0, IDUSUARIOREST = 0, IDREST = 7 
          FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
          JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
          JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
          JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
          JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
          WHERE GRUS.IDUSUARIO = @0 AND MCM.IDMCM = @1
          `, [IDUSUARIO, mcm.IDMCM]);
            }
        }
        return this.buildReturnObject(IDUSUARIO, mcm.IDMCM, UUIDUSUARIOMCM, payload, qr, true);
    }
    async buildReturnObject(IDUSUARIO, IDMCM, UUIDUSUARIOMCM, payload, qr, isNovo) {
        const returnObj = new integrator_user_mcm_dto_1.IntegradorUserToMcmDto();
        returnObj.UUIDUSUARIO = payload.UUIDUSUARIO;
        returnObj.UUIDMCM = payload.UUIDMCM;
        returnObj.UUIDUSUARIOMCM = UUIDUSUARIOMCM;
        returnObj.COMPLEMENTO = [];
        let sqlComplemento = `
      SELECT CP.UUIDCOMPLEMENTO, CP.VLCOMPLEMENTO, TPC.DSCOMPLEMENTO 
      FROM MLGRUPOUSUARIO_MLUSUARIO GRUS 
      JOIN MLGRUPOUSUARIO GU ON (GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO) 
      JOIN MLUNIDADELOGICA UL ON (GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA) 
      JOIN MLMODULE MD ON (MD.IDMODULE = UL.IDMODULE) 
      JOIN MLMCM MCM ON (MCM.IDMCM = MD.IDMCM) 
      JOIN MLUSUARIO US ON (GRUS.IDUSUARIO = US.IDUSUARIO) 
      JOIN MLUSUARIO_MLENDERECO USEN ON (USEN.IDUSUARIO = US.IDUSUARIO AND USEN.IDMCM = MCM.IDMCM) 
      JOIN MLENDERECO EN ON (EN.IDENDERECO = USEN.IDENDERECO) 
      JOIN MLCOMPLEMENTO CP ON (CP.IDENDERECO = EN.IDENDERECO)  
      JOIN MLTIPOCOMPLEMENTO TPC ON (CP.IDTIPOCOMPLEMENTO = TPC.IDTIPOCOMPLEMENTO) 
    `;
        let resultCompls;
        if (isNovo) {
            sqlComplemento += ` WHERE TRY_CONVERT(UNIQUEIDENTIFIER, USEN.UUIDENDERECODUSUARIOMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)`;
            resultCompls = await qr.query(sqlComplemento, [UUIDUSUARIOMCM]);
        }
        else {
            sqlComplemento += ` WHERE GRUS.IDUSUARIO = @0 AND MCM.IDMCM = @1`;
            resultCompls = await qr.query(sqlComplemento, [IDUSUARIO, IDMCM]);
        }
        for (const rc of resultCompls) {
            const comp = new integrator_user_mcm_dto_1.UserComplementoDto();
            comp.UUIDCOMPLEMENTO = rc.UUIDCOMPLEMENTO;
            comp.VLCOMPLEMENTO = rc.VLCOMPLEMENTO;
            comp.DSCOMPLEMENTO = rc.DSCOMPLEMENTO;
            returnObj.COMPLEMENTO.push(comp);
        }
        return returnObj;
    }
};
exports.IntegratorUserMcmService = IntegratorUserMcmService;
exports.IntegratorUserMcmService = IntegratorUserMcmService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], IntegratorUserMcmService);
//# sourceMappingURL=integrator-user-mcm.service.js.map