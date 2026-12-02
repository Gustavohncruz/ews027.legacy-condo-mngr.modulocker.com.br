import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { InjectDataSource } from "@nestjs/typeorm";
import { TransactionIntegracaoDto, TransactionQtdDto } from 'src/common/controllers/integrator/types/integrator-search-qtd-transaction.dto';
import { ITransactionIntegracao, ITransactionIntegracaoOffSet } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface';
import { chaveBoxDelphi } from '../crypto/chave-box';
import { IIntegracaoTransactionRenew } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-renew.interface';
import { TransactionPendingDto } from 'src/common/controllers/integrator/types/integrator-transaction-pending.dto';
import { LegacyCryptoHelper } from 'src/common/helper/legacy-crypto.helper';
import { McmHttpClientHelper } from 'src/common/helper/mcm-http-client.helper';

@Injectable()
export class IntegratorTransactionService {
    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource,
        private readonly mcmHttpClient: McmHttpClientHelper,) { }

    private buildTransactionWhereClause(payload: ITransactionIntegracao): {
        whereSql: string;
        params: any[];
    } {
        const whereConditions: string[] = [];
        const params: any[] = [];

        if (payload.UUIDTRANSACAO) {
            whereConditions.push(
                `TRY_CONVERT(UNIQUEIDENTIFIER, T.UUIDTRANSACAO) = TRY_CONVERT(UNIQUEIDENTIFIER, @${params.length})`,
            );
            params.push(payload.UUIDTRANSACAO);
        }

        if (payload.UUIDUSUARIO) {
            whereConditions.push(
                `TRY_CONVERT(UNIQUEIDENTIFIER, U.UUIDUSUARIO) = TRY_CONVERT(UNIQUEIDENTIFIER, @${params.length})`,
            );
            params.push(payload.UUIDUSUARIO);
        }

        if (payload.UUIDINTEGRADOR) {
            whereConditions.push(
                `TRY_CONVERT(UNIQUEIDENTIFIER, INTE.UUIDINTEGRADOR) = TRY_CONVERT(UNIQUEIDENTIFIER, @${params.length})`,
            );
            params.push(payload.UUIDINTEGRADOR);
        }

        if (payload.UUIDINSTALL) {
            whereConditions.push(
                `TRY_CONVERT(UNIQUEIDENTIFIER, INS.UUIDINSTALL) = TRY_CONVERT(UNIQUEIDENTIFIER, @${params.length})`,
            );
            params.push(payload.UUIDINSTALL);
        }

        if (payload.UUIDMCM) {
            whereConditions.push(
                `TRY_CONVERT(UNIQUEIDENTIFIER, MCM.UUIDMCM) = TRY_CONVERT(UNIQUEIDENTIFIER, @${params.length})`,
            );
            params.push(payload.UUIDMCM);
        }

        if (payload.BOX !== undefined && payload.BOX > 0) {
            whereConditions.push(`B.TAG = @${params.length}`);
            params.push(payload.BOX);
        }

        if (payload.STTRANSACAO !== undefined && payload.STTRANSACAO !== -1) {
            whereConditions.push(`T.STTRANSACAO = @${params.length}`);
            params.push(payload.STTRANSACAO);
        }

        if (payload.DHINICIO) {
            whereConditions.push(`T.DHTRANSACAO >= @${params.length}`);
            params.push(payload.DHINICIO);
        }

        if (payload.DHFIM) {
            whereConditions.push(`T.DHTRANSACAO <= @${params.length}`);
            params.push(payload.DHFIM);
        }

        const whereSql =
            whereConditions.length > 0
                ? ' WHERE ' + whereConditions.join(' AND ')
                : '';

        return { whereSql, params };
    }

    async IntegratorTransactionQTD(payload: ITransactionIntegracao): Promise<TransactionQtdDto> {
        const SQL_INTEGRADOR = `
      SELECT COUNT(*) AS QTD 
      FROM MLTRANSACAO T 
      JOIN MLLOCACAO L ON ( T.IDTRANSACAO = L.IDTRANSACAO ) 
      JOIN MLUSUARIO U ON ( T.IDUSUARIODEST = U.IDUSUARIO ) 
      JOIN MLBOX B ON ( L.IDBOX = B.IDBOX ) 
      JOIN MLTAMANHOBOX TB ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX ) 
      JOIN MLUNIDADELOGICA UL ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
      JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE ) 
      JOIN MLMCM MCM ON ( MCM.IDMCM = MD.IDMCM ) 
      JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL) 
      JOIN MLINTEGRADOR INTE ON ( INTE.IDINTEGRADOR = INS.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1) 
    `;

        const { whereSql, params } = this.buildTransactionWhereClause(payload);
        const finalQuery = SQL_INTEGRADOR + whereSql;

        try {
            const result = await this.dataSource.query(finalQuery, params);
            const qtd = result && result.length > 0 ? result[0].QTD : 0;

            return { QTD: qtd };
        } catch (error) {
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : 'Erro ao consultar quantidade de transações';
            throw new InternalServerErrorException(errorMessage);
        }
    }

    async IntegradorTransactions(payload: ITransactionIntegracaoOffSet): Promise<TransactionIntegracaoDto[]> {

        const SQL_INTEGRADOR = `
      SELECT T.UUIDTRANSACAO, INTE.UUIDINTEGRADOR, INS.UUIDINSTALL, MCM.UUIDMCM, U.UUIDUSUARIO, 
             B.TAG, L.QRCODE, T.DHTRANSACAO, T.STTRANSACAO, TB.DESCRICAO AS SIZE, T.PSW, 
             INS.DSINSTALL, MCM.DSMCM, L.DHINICIO, L.DHFIM, U.NMUSUARIO 
      FROM MLTRANSACAO T 
      JOIN MLLOCACAO L ON ( T.IDTRANSACAO = L.IDTRANSACAO ) 
      JOIN MLUSUARIO U ON ( T.IDUSUARIODEST = U.IDUSUARIO ) 
      JOIN MLBOX B ON ( L.IDBOX = B.IDBOX ) 
      JOIN MLTAMANHOBOX TB ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX ) 
      JOIN MLUNIDADELOGICA UL ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
      JOIN MLMODULE MD ON ( MD.IDMODULE = UL.IDMODULE ) 
      JOIN MLMCM MCM ON ( MCM.IDMCM = MD.IDMCM ) 
      JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL) 
      JOIN MLINTEGRADOR INTE ON ( INTE.IDINTEGRADOR = INS.IDINTEGRADOR AND INTE.IDAPPNOTIFICACAO <> 1 )
    `;

        const { whereSql, params } = this.buildTransactionWhereClause(payload);
        let finalQuery = SQL_INTEGRADOR + whereSql;

        finalQuery += ` ORDER BY L.DHINICIO DESC OFFSET @${params.length} ROWS FETCH NEXT @${params.length + 1} ROWS ONLY`;
        params.push(payload.OFFSET, payload.LIMIT);

        try {
            const results = await this.dataSource.query(finalQuery, params);

            if (!results || results.length === 0) {
                throw new Error('Nenhum registro Encontrado');
            }

            const CHAVEBOX = chaveBoxDelphi();

            return results.map((row) => {
                const item = new TransactionIntegracaoDto();
                item.UUIDTRANSACAO = row.UUIDTRANSACAO;
                item.UUIDUSUARIO = row.UUIDUSUARIO;
                item.DHTRANSACAO = row.DHTRANSACAO;
                item.UUIDINTEGRADOR = row.UUIDINTEGRADOR;
                item.UUIDINSTALL = row.UUIDINSTALL;
                item.TICKET = row.QRCODE;
                item.SIZE = row.SIZE;
                item.BOX = row.TAG;
                item.UUIDMCM = row.UUIDMCM;
                item.STTRANSACAO = row.STTRANSACAO;
                item.DHINICIO = row.DHINICIO;
                item.DHFIM = row.DHFIM;
                item.DSINSTALL = row.DSINSTALL;
                item.DSMCM = row.DSMCM;
                item.NMUSUARIO = row.NMUSUARIO;
                item.PSW = LegacyCryptoHelper.decryptRijndael(row.PSW, CHAVEBOX);

                return item;
            });
        } catch (error) {
            throw error;
        }
    }

    async IntegradorTransactionRenew(payload: IIntegracaoTransactionRenew): Promise<void> {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction();

        try {
            // 1. Busca a Transação
            const sqlTransacao = `
        SELECT T.IDTRANSACAO, MCM.DSMCM, MCM.IP, B.TAG AS BOX, T.PSW, L.QRCODE, T.DHTRANSACAO,
               MCM.CAHTAVALIDITYMIN, F.FLHORARIOVERAO, F.GMT, F.IDFUSOHORARIO, T.STTRANSACAO,
               U.TOKEN, U.GUID, L.IDBOX, B.TAG, T.IDUSUARIODEST, MCM.IDMCM, U.TELEFONE,
               CR.PSW AS CRPSW, CR.IDUSUARIO AS CRIDUSUARIO, CR.QRCODE AS CRQRCODE, 
               CR.IDCREDENCIAL, USER_CR.GUID AS CRGUID, USER_CR.TOKEN AS CRTOKEN, 
               USER_CR.TELEFONE AS CRTELEFONE,
               ISNULL(MCM.ISBROKER_MODULOCKER,0) AS ISBROKER_MODULOCKER, MCM.SNMCM
        FROM MLTRANSACAO T
        JOIN MLLOCACAO L ON ( T.IDTRANSACAO = L.IDTRANSACAO )
        JOIN MLUSUARIO U ON ( T.IDUSUARIODEST = U.IDUSUARIO )
        JOIN MLBOX B ON ( B.IDBOX = L.IDBOX )
        JOIN MLUNIDADELOGICA UL ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
        JOIN MLMODULE M ON ( UL.IDMODULE = M.IDMODULE )
        JOIN MLMCM MCM ON ( MCM.IDMCM = M.IDMCM )
        JOIN MLENDERECO E ON ( E.IDENDERECO = MCM.IDENDERECO )
        JOIN MLCIDADE C ON ( C.IDCIDADE = E.IDCIDADE )
        JOIN MLFUSOHORARIO F ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
        LEFT JOIN MLCREDENCIAL CR ON ( CR.IDTRANSACAO = T.IDTRANSACAO )
        LEFT JOIN MLUSUARIO USER_CR ON ( CR.IDUSUARIO = USER_CR.IDUSUARIO )
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, T.UUIDTRANSACAO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
      `;

            const transResult = await qr.query(sqlTransacao, [payload.UUIDTRANSACAO]);

            if (!transResult || transResult.length === 0) {
                throw new BadRequestException('Transação não localizada');
            }

            const invalidStatuses = [5, 6, 7, 9, 10, 12, 13, 15, 16];
            if (invalidStatuses.includes(transResult[0].STTRANSACAO)) {
                throw new BadRequestException(
                    'Transação não pode ser renovada no status atual.',
                );
            }

            const IDTRANSACAO = transResult[0].IDTRANSACAO;
            const IDMCM = transResult[0].IDMCM;

            const sqlMcm = `
        SELECT M.IDMCM, M.IP, M.CAHTAVALIDITYMIN, ISNULL(I.IDINTEGRADOR,0) AS IDINTEGRADOR,
               ISNULL(M.ISBROKER_MODULOCKER,0) AS ISBROKER_MODULOCKER, M.SNMCM, M.MANAGEMENTNODEJS
        FROM MLMCM M
        JOIN MLINSTALL A ON (M.IDINSTALL = A.IDINSTALL)
        LEFT JOIN MLINTEGRADOR I ON ( A.IDINTEGRADOR = I.IDINTEGRADOR AND I.IDAPPNOTIFICACAO <> 1)
        WHERE M.IDMCM = @0
      `;
            const mcmResult = await qr.query(sqlMcm, [IDMCM]);

            let sendToIntegrador = false;
            let CAHTAVALIDITYMIN = transResult[0].CAHTAVALIDITYMIN;
            let IP = transResult[0].IP;
            let ISBROKER_MODULOCKER = transResult[0].ISBROKER_MODULOCKER;
            let SNMCM = transResult[0].SNMCM;

            if (mcmResult && mcmResult.length > 0) {
                sendToIntegrador =
                    mcmResult[0].IDINTEGRADOR > 0 && mcmResult[0].IDINTEGRADOR !== 11;
                CAHTAVALIDITYMIN = mcmResult[0].CAHTAVALIDITYMIN;
                IP = mcmResult[0].IP;
                ISBROKER_MODULOCKER = mcmResult[0].ISBROKER_MODULOCKER;
                SNMCM = mcmResult[0].SNMCM;
            }

            for (const row of transResult) {
                const isCredencial = row.IDCREDENCIAL !== null;
                const IDUSUARIO = isCredencial ? row.CRIDUSUARIO : row.IDUSUARIODEST;
                const STTRANSACAO = row.STTRANSACAO;

                const strKey = isCredencial ? row.CRGUID : row.GUID;
                const pswCriptografado = isCredencial ? row.CRPSW : row.PSW;

                const CHAVEBOX = chaveBoxDelphi();
                const pswAberto = LegacyCryptoHelper.decryptRijndael(
                    pswCriptografado,
                    CHAVEBOX,
                );
                let novoPswCriptografado = '';

                if (strKey && strKey.trim().length > 0) {
                    const dynamicKey = LegacyCryptoHelper.createKeyFromGuid(strKey);
                    novoPswCriptografado = LegacyCryptoHelper.encryptRijndael(
                        pswAberto,
                        dynamicKey,
                    );
                }

                const dataIni = new Date();
                const dataFim = new Date(dataIni.getTime() + CAHTAVALIDITYMIN * 60000);
                const hashTransacao = LegacyCryptoHelper.generateMD5Hex(
                    IDTRANSACAO.toString(),
                );

                // EXTERNAL CALL: GET QRCODE CAHTA (Placeholder original mantido)
                let qrcodeGerado = '';
                try {
                    qrcodeGerado = `MOCK_QR_${IDTRANSACAO}`;
                } catch {
                    throw new Error(`Erro Cahta : IDTRANSACAO ${IDTRANSACAO}`);
                }

                if (!qrcodeGerado) {
                    throw new Error('Falha ao gerar o QRCode (QRCode Vazio).');
                }

                // COMUNICAÇÃO COM O LOCKER (MCM) VIA HTTP
                const TID = Math.floor(Math.random() * 2147483647);
                const actionJson = {
                    tid: TID.toString(),
                    action: 3,
                    args: {
                        command: 2,
                        IDTRANSACAO: IDTRANSACAO,
                        TICKET: qrcodeGerado,
                    },
                };

                try {
                    // Quando habilitar o envio real para o MCM:
                    // const res = await this.mcmHttpClient.post(
                    //   { ip: IP, idMcm: IDMCM, isBroker: ISBROKER_MODULOCKER, snMcm: SNMCM, routeType: 'action' },
                    //   actionJson,
                    // );
                    // const mcmStatus = res.status;

                    const mcmStatus = 200;

                    if (mcmStatus !== 200 && mcmStatus !== 201) {
                        throw new Error(`Falha na resposta do MCM, Resposta: ${mcmStatus}`);
                    }
                } catch (error) {
                    const errorMessage =
                        error instanceof Error ? error.message : 'Falha ao acessar MCM';
                    throw new InternalServerErrorException(errorMessage);
                }

                // 3. Atualizações no Banco
                await qr.query(
                    `
          IF NOT EXISTS(SELECT IDMCMACTIONACK FROM MLMCMACTIONACK WHERE IDMCM = @0 AND STMCMACTIONACK = @1 AND ID = @2)
            INSERT INTO MLMCMACTIONACK (IDMCM, STMCMACTIONACK, TID, ID) VALUES (@0, @1, @3, @2)
          ELSE
            UPDATE MLMCMACTIONACK SET DTSYN = GETUTCDATE() WHERE IDMCM = @0 AND STMCMACTIONACK = @1 AND TID = @3
        `,
                    [IDMCM, 3, IDTRANSACAO, TID],
                );

                await qr.query(
                    `UPDATE MLLOCACAO SET QRCODE = @0 WHERE IDTRANSACAO = @1`,
                    [qrcodeGerado, IDTRANSACAO],
                );
                await qr.query(
                    `UPDATE MLTRANSACAO SET STTRANSACAO = 0, DHTRANSACAO = GETUTCDATE() WHERE IDTRANSACAO = @0 AND STTRANSACAO <> 5`,
                    [IDTRANSACAO],
                );
                await qr.query(
                    `INSERT INTO MLLOGTRANSACAO (IDSTTRANSACAO, IDTRANSACAO, DHLOGTRANSACAO, OBS) VALUES (@0, @1, GETUTCDATE(), @2)`,
                    [STTRANSACAO, IDTRANSACAO, payload.OBS || ''],
                );

                if (isCredencial) {
                    await qr.query(
                        `UPDATE MLCREDENCIAL SET QRCODE = @0 WHERE IDCREDENCIAL = @1`,
                        [qrcodeGerado, row.IDCREDENCIAL],
                    );
                }

                // 4. Integração Customizada (JSON_INTEGRADOR_HOTELS)
                if (sendToIntegrador) {
                    const bodyJson = JSON.stringify({
                        transaction: payload.UUIDTRANSACAO,
                        idtransaction: IDTRANSACAO,
                        ticket: qrcodeGerado,
                        psw: pswAberto,
                    });

                    await qr.query(
                        `
            INSERT INTO MLQUEUECMD (HOST, URL, BODY, PRIORITY, ATTEMPTS, DTCMD, IDMCM, IDTRANSACAO, IDUSUARIO) 
            VALUES (@0, @1, @2, 1, 0, GETUTCDATE(), @3, @4, @5)
          `,
                        [
                            process.env.URL_SEND_INTEGRADOR || 'http://localhost',
                            '/integrators/notification',
                            bodyJson,
                            IDMCM,
                            IDTRANSACAO,
                            IDUSUARIO,
                        ],
                    );
                }
            }

            await qr.commitTransaction();
        } catch (error) {
            await qr.rollbackTransaction();
            throw error;
        } finally {
            await qr.release();
        }
    }

    async IntegratorTransactionPending(payload: TransactionPendingDto): Promise<void> {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction();

        try {
            const sqlGetTransaction = `
        SELECT T.IDTRANSACAO, T.IDUSUARIODEST, B.TAG, MCM.IP, MCM.IDMCM,
               ISNULL(MCM.ISBROKER_MODULOCKER, 0) AS ISBROKER_MODULOCKER, 
               MCM.SNMCM, MCM.MANAGEMENTNODEJS
        FROM MLTRANSACAO T
        JOIN MLLOCACAO L ON ( T.IDTRANSACAO = L.IDTRANSACAO )
        JOIN MLBOX B ON ( L.IDBOX = B.IDBOX )
        JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
        JOIN MLMODULE M ON ( M.IDMODULE = UL.IDMODULE )
        JOIN MLMCM MCM ON ( MCM.IDMCM = M.IDMCM )
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, T.UUIDTRANSACAO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
      `;

            const resultTrans = await qr.query(sqlGetTransaction, [
                payload.UUIDTRANSACAO,
            ]);

            if (!resultTrans || resultTrans.length === 0) {
                throw new NotFoundException('Transacao não localizada.');
            }

            const {
                IDTRANSACAO,
                IDUSUARIODEST,
                TAG: BOX_TAG,
                IP: MCM_IP,
                IDMCM,
                ISBROKER_MODULOCKER,
                SNMCM,
                MANAGEMENTNODEJS,
            } = resultTrans[0];

            const TID = Math.floor(Math.random() * 2147483647);

            const actionJson = {
                tid: TID.toString(),
                action: 3,
                args: {
                    command: 0,
                    user_id: IDUSUARIODEST,
                    box_tag: BOX_TAG,
                },
            };

            const targetConfig = {
                ip: MCM_IP,
                idMcm: IDMCM,
                isBroker: ISBROKER_MODULOCKER,
                snMcm: SNMCM,
                routeType: 'action' as const,
            };

            const { url } = this.mcmHttpClient.buildRequestParams(targetConfig);

            // Integração HTTP (Apenas se não for MANAGEMENTNODEJS)
            if (MANAGEMENTNODEJS !== 1) {
                let responseData: any;

                try {
                    const response = await this.mcmHttpClient.post(
                        targetConfig,
                        actionJson,
                        20000,
                    );
                    responseData = response.data;
                } catch (error: any) {
                    const errorBody = JSON.stringify(
                        error.response?.data || error.message,
                    );
                    await qr.query(
                        `
            INSERT INTO MLRESTLOGCOMM (REQUESTBODY, HTTPMETHOD, PATHINFO, CLIENTIP, ACTIONNAME, STATUSCODE, REASONSTRING, DTACTION, RESPONSE)
            VALUES (@0, 'POST', @1, '', 'TResolveTransaction.SetPendingTransaction', 500, '', GETUTCDATE(), @2)
          `,
                        [
                            JSON.stringify(actionJson),
                            url,
                            `Falha ao acessar MCM: ${errorBody}`,
                        ],
                    );

                    throw new InternalServerErrorException(
                        `Falha ao acessar MCM: ${error.message}`,
                    );
                }

                const errorCode = responseData?.error_code ?? -1;

                if (errorCode !== 0) {
                    await qr.query(
                        `
            INSERT INTO MLRESTLOGCOMM (REQUESTBODY, HTTPMETHOD, PATHINFO, CLIENTIP, ACTIONNAME, STATUSCODE, REASONSTRING, DTACTION, RESPONSE)
            VALUES (@0, 'POST', @1, '', 'TResolveTransaction.SetPendingTransaction', 500, '', GETUTCDATE(), @2)
          `,
                        [
                            JSON.stringify(actionJson),
                            url,
                            `Falha ao ler arquivo JSON ou error_code = ${errorCode}`,
                        ],
                    );

                    throw new BadRequestException(
                        `Falha ao acessar MCM: error_code ${errorCode}`,
                    );
                }

                await qr.query(
                    `
          IF NOT EXISTS(SELECT IDMCMACTIONACK FROM MLMCMACTIONACK WHERE IDMCM = @0 AND STMCMACTIONACK = @1 AND ID = @2)
            INSERT INTO MLMCMACTIONACK (IDMCM, STMCMACTIONACK, TID, ID) VALUES (@0, @1, @3, @2)
          ELSE
            UPDATE MLMCMACTIONACK SET DTSYN = GETUTCDATE() WHERE IDMCM = @0 AND STMCMACTIONACK = @1 AND TID = @3
        `,
                    [IDMCM, 3, IDTRANSACAO, TID],
                );
            }

            await qr.query(
                `UPDATE MLTRANSACAO SET DHTRANSACAO = GETUTCDATE() WHERE IDTRANSACAO = @0`,
                [IDTRANSACAO],
            );

            await qr.commitTransaction();
        } catch (error) {
            await qr.rollbackTransaction();

            if (error instanceof Error && !error.message.includes('MCM')) {
                console.error(
                    `[TResolveTransaction.SetPendingTransaction] Ocorreu o seguinte erro ao executar UPDATE_TRANSACTION: ${error.message}`,
                );
            }

            throw error;
        } finally {
            await qr.release();
        }
    }

    async IntegratorTransactionDelete(payload: TransactionPendingDto): Promise<any> {
        const qr = this.dataSource.createQueryRunner();
        await qr.connect();
        await qr.startTransaction();

        let bodyAsString = '';
        const OPERACAOABORTADA = 12;

        try {
            const sqlGetTransaction = `
        SELECT T.IDTRANSACAO, T.IDUSUARIODEST, B.TAG, MCM.IP, MCM.IDMCM, 
               ISNULL(MCM.ISBROKER_MODULOCKER,0) AS ISBROKER_MODULOCKER, MCM.SNMCM, 
               T.PSW, MCM.UUIDMCM, ISNULL(I.IDINTEGRADOR,0) AS IDINTEGRADOR, 
               MCM.MANAGEMENTNODEJS 
        FROM MLTRANSACAO T 
        JOIN MLLOCACAO L ON ( T.IDTRANSACAO = L.IDTRANSACAO ) 
        JOIN MLBOX B ON ( L.IDBOX = B.IDBOX ) 
        JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA ) 
        JOIN MLMODULE M ON ( M.IDMODULE = UL.IDMODULE ) 
        JOIN MLMCM MCM ON ( MCM.IDMCM = M.IDMCM ) 
        LEFT JOIN MLINSTALL I ON ( MCM.IDINSTALL = I.IDINSTALL ) 
        WHERE TRY_CONVERT(UNIQUEIDENTIFIER, T.UUIDTRANSACAO) = TRY_CONVERT(UNIQUEIDENTIFIER, @0)
      `;

            const transRes = await qr.query(sqlGetTransaction, [
                payload.UUIDTRANSACAO,
            ]);

            if (!transRes || transRes.length === 0) {
                throw new BadRequestException('MCM ou transação não localizada.');
            }

            const {
                IDTRANSACAO,
                IDUSUARIODEST,
                TAG: BOX_TAG,
                IP: MCM_IP,
                IDMCM,
                ISBROKER_MODULOCKER,
                SNMCM,
                PSW: CRYPTO_PSW,
                UUIDMCM,
                IDINTEGRADOR,
                MANAGEMENTNODEJS,
            } = transRes[0];

            const actionJson = {
                tid: IDTRANSACAO,
                command: 7,
                args: { box: BOX_TAG },
            };

            let responseCode = 201; // Default caso bypass

            if (MANAGEMENTNODEJS !== 1) {
                try {
                    const response = await this.mcmHttpClient.post(
                        {
                            ip: MCM_IP,
                            idMcm: IDMCM,
                            isBroker: ISBROKER_MODULOCKER,
                            snMcm: SNMCM,
                            routeType: 'command',
                        },
                        actionJson,
                        30000,
                    );

                    responseCode = response.status;
                    bodyAsString = JSON.stringify(response.data);
                } catch (error: any) {
                    throw new InternalServerErrorException(
                        `Falha ao acessar MCM: ${error.message}`,
                    );
                }
            }

            if (responseCode !== 200 && responseCode !== 201) {
                throw new BadRequestException(bodyAsString);
            }

            await qr.query(
                `UPDATE MLLOCACAO SET DHFIMCOMM = GETUTCDATE() WHERE IDTRANSACAO = @0`,
                [IDTRANSACAO],
            );
            await qr.query(
                `UPDATE MLLOCACAO SET DHFIM = GETUTCDATE() WHERE IDTRANSACAO = @0 AND DHFIM IS NULL`,
                [IDTRANSACAO],
            );
            await qr.query(
                `UPDATE MLTRANSACAO SET STTRANSACAO = @0, DHTRANSACAO = GETUTCDATE() WHERE IDTRANSACAO = @1 AND STTRANSACAO <> 5`,
                [OPERACAOABORTADA, IDTRANSACAO],
            );
            await qr.query(
                `INSERT INTO MLLOGTRANSACAO (IDSTTRANSACAO, IDTRANSACAO, DHLOGTRANSACAO, OBS) VALUES (@0, @1, GETUTCDATE(), 'INTEGRACAO')`,
                [OPERACAOABORTADA, IDTRANSACAO],
            );

            // Integração Específica (Gear Tecnorise) IDINTEGRADOR = 11
            if (IDINTEGRADOR === 11) {
                const sqlGetReceiver = `
          SELECT DISTINCT CO.RECEIVERID 
          FROM MLUSUARIO U WITH(NOLOCK) 
          JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = @0) 
          JOIN MLCOMPLEMENTO CO WITH(NOLOCK) ON UE.IDENDERECO = CO.IDENDERECO 
          WHERE U.IDUSUARIO = @1
        `;

                const userRes = await qr.query(sqlGetReceiver, [IDMCM, IDUSUARIODEST]);

                if (userRes && userRes.length > 0 && userRes[0].RECEIVERID > 0) {
                    const RECEIVERID = userRes[0].RECEIVERID;
                    const CHAVEBOX = chaveBoxDelphi();
                    const pswAberto = LegacyCryptoHelper.decryptRijndael(
                        CRYPTO_PSW,
                        CHAVEBOX,
                    );

                    const strJsonGear = JSON.stringify({
                        status: 'canceled',
                        id: payload.UUIDTRANSACAO,
                        publicLockerId: UUIDMCM,
                        collectToken: pswAberto,
                        receiverId: RECEIVERID.toString(),
                    });

                    await qr.query(
                        `
            INSERT INTO MLQUEUECMD (HOST, URL, BODY, PRIORITY, ATTEMPTS, DTCMD, IDMCM, IDTRANSACAO, IDUSUARIO) 
            VALUES ('https://admin.gear-tecnorise.com', '/api/smartlocker', @0, 1, 0, GETUTCDATE(), @1, @2, @3)
          `,
                        [strJsonGear, IDMCM, IDTRANSACAO, IDUSUARIODEST],
                    );
                }
            }

            await qr.commitTransaction();

            return bodyAsString ? JSON.parse(bodyAsString) : { message: 'Sucesso' };
        } catch (error) {
            await qr.rollbackTransaction();

            if (
                error instanceof Error &&
                !error.message.includes('MCM') &&
                !error.message.includes('MCM ou transação')
            ) {
                throw new InternalServerErrorException(
                    `Falha na resposta do MCM ${error.message}`,
                );
            }
            throw error;
        } finally {
            await qr.release();
        }
    }

}
