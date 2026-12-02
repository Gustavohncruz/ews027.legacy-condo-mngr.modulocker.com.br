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
exports.TransactionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const MlMcm_entity_1 = require("../../../models/delphi/MlMcm/MlMcm.entity");
const list_and_count_service_1 = require("../../../../components/list-and-count/list-and-count.service");
const mssql_error_translators_1 = require("../../../../components/list-and-count/mssql-error-translators");
const typeorm_2 = require("typeorm");
const database_con_names_1 = require("../../../constants/database-con-names");
const MlUsuario_entity_1 = require("../../../models/delphi/MlUsuario/MlUsuario.entity");
const appError_1 = require("../../../exceptions/appError");
const MlTransacao_entity_1 = require("../../../models/delphi/MlTransacao/MlTransacao.entity");
const transaction_update_dto_1 = require("../../../controllers/transaction/types/transaction-update.dto");
const MlBox_entity_1 = require("../../../models/delphi/MlBox/MlBox.entity");
const MlLocacao_entity_1 = require("../../../models/delphi/MlLocacao/MlLocacao.entity");
const MlCredencial_entity_1 = require("../../../models/delphi/MlCredencial/MlCredencial.entity");
const translate_status_types_1 = require("../../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/translate-status-types");
const transaction_types_1 = require("../../../../components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types");
const crypto = require("crypto");
const uuid_compare_helper_1 = require("../../../helper/uuid-compare.helper");
const utcDate_helper_1 = require("../../../helper/utcDate.helper");
const chave_box_1 = require("../crypto/chave-box");
const node_crypto_1 = require("node:crypto");
let TransactionService = class TransactionService extends list_and_count_service_1.ListAndCountService {
    constructor(mlTransacaoRepo, mlMcmRepo, mlUsuarioRepo, mlBoxRepo, dataSource) {
        super();
        this.mlTransacaoRepo = mlTransacaoRepo;
        this.mlMcmRepo = mlMcmRepo;
        this.mlUsuarioRepo = mlUsuarioRepo;
        this.mlBoxRepo = mlBoxRepo;
        this.dataSource = dataSource;
        this.repository = mlTransacaoRepo;
        this.entityClass = MlTransacao_entity_1.MlTransacao;
        this.relations = [];
    }
    async insertTransaction(dto) {
        if ((!dto.uuidTransaction) || (dto.uuidTransaction.trim() === '')) {
            throw new appError_1.AppError(`uuidTransaction não informado`, 400);
        }
        const transacaoExistente = await this.mlTransacaoRepo.findOne({
            where: { uuidTransacao: dto.uuidTransaction }
        });
        if (transacaoExistente) {
            const updateDto = new transaction_update_dto_1.TransactionUpdateDTO();
            updateDto.uuidTransaction = dto.uuidTransaction;
            updateDto.dhEnd = dto.dhEnd;
            updateDto.status = dto.status;
            updateDto.dhValidity = dto.dhValidity;
            return await this.updateTransaction(updateDto);
        }
        const mcm = await this.mlMcmRepo.findOne({
            where: { snMcm: dto.snMcm }
        });
        if (!mcm)
            throw new appError_1.AppError(`Modulocker inválido ${dto.snMcm}`, 400);
        const boxResult = await this.dataSource.query(`
                SELECT B.idBox
                FROM MLBOX B WITH(NOLOCK) 
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA ) 
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE ) 
                JOIN MLMCM MCM WITH(NOLOCK) ON ( M.IDMCM = MCM.IDMCM )
                WHERE B.TAG = @0 AND M.IDMCM = @1
            `, [dto.tag, mcm.idMcm]);
        const box = boxResult.length > 0 ? boxResult[0] : null;
        if (!box) {
            throw new appError_1.AppError(`Box ${dto.tag} não encontrado para o Modulocker ${dto.snMcm}`, 400);
        }
        if (!dto.users || dto.users.length === 0) {
            throw new appError_1.AppError('A transação exige pelo menos um usuário.', 400);
        }
        const uuidUsers = dto.users.map(user => user.uuidUser);
        const usuarios = await this.mlUsuarioRepo.find({
            where: { uuidUsuario: (0, typeorm_2.In)(uuidUsers) }
        });
        const missingUuids = uuidUsers.filter(uuid => !usuarios.some(u => (0, uuid_compare_helper_1.uuidEquals)(uuid, u.uuidUsuario)));
        if (missingUuids.length > 0) {
            const uniqueMissingUuids = [...new Set(missingUuids)];
            throw new appError_1.AppError(`Os seguintes usuários não foram encontrados: ${uniqueMissingUuids.join(', ')}`, 400);
        }
        const firstUser = dto.users[0];
        const firstUsuario = usuarios.find(u => (0, uuid_compare_helper_1.uuidEquals)(u.uuidUsuario, firstUser.uuidUser));
        const firstPsw = firstUser.psw;
        const firstQrCode = firstUser.qrCode;
        const newStatus = translate_status_types_1.FsmToLegacyMapper[dto.status];
        return await this.dataSource.transaction(async (manager) => {
            try {
                const transacao = new MlTransacao_entity_1.MlTransacao();
                transacao.flgNotif = 1;
                transacao.uuidTransacao = dto.uuidTransaction;
                transacao.idUsuarioDest = firstUsuario.idUsuario;
                transacao.deliveryMode = dto.deliveryMode;
                transacao.entregador = dto.deliveryPerson;
                transacao.dhComm = (0, utcDate_helper_1.getUtcDate)();
                transacao.dhTransacao = dto.dhStart;
                transacao.obs = dto.obs;
                if (dto.dhValidity !== undefined && dto.dhValidity !== null) {
                    transacao.dhValidity = dto.dhValidity;
                }
                transacao.stTransacao = translate_status_types_1.FsmToLegacyMapper[dto.status];
                transacao.psw = this.encryptString(firstPsw);
                const transacaoSalva = await manager.save(transacao);
                const locacao = new MlLocacao_entity_1.MlLocacao();
                locacao.idMcm = mcm.idMcm;
                locacao.idBox = box.idBox;
                locacao.dhInicio = dto.dhStart;
                locacao.dhFim = dto?.dhEnd ?? null;
                locacao.idTransacao = transacaoSalva.idTransacao;
                locacao.qrCode = firstQrCode;
                await manager.save(locacao);
                const listUsers = [];
                for (const user of dto.users) {
                    const usuario = usuarios.find(u => (0, uuid_compare_helper_1.uuidEquals)(u.uuidUsuario, user.uuidUser));
                    if (usuario) {
                        let psw = this.encryptString(user.psw);
                        if (dto.deliveryMode === 1 || dto.deliveryPerson === 1) {
                            const credencial = new MlCredencial_entity_1.MlCredencial();
                            credencial.idTransacao = transacaoSalva.idTransacao;
                            credencial.idUsuario = usuario.idUsuario;
                            credencial.psw = psw;
                            credencial.qrCode = user.qrCode;
                            await manager.save(credencial);
                        }
                        listUsers.push({
                            uuidUser: usuario.uuidUsuario,
                            qrCode: user.qrCode,
                            psw: psw
                        });
                    }
                }
                if (newStatus === 8) {
                    await this.senderAdmPushNotification(manager, transacaoSalva.idTransacao).catch(err => {
                        console.error('Erro ao enviar notificação ADM:', err);
                    });
                }
                return {
                    idTransactionLegacy: transacaoSalva.idTransacao,
                    uuidTransaction: transacaoSalva.uuidTransacao,
                    status: dto.status,
                    users: listUsers
                };
            }
            catch (error) {
                if (error instanceof appError_1.AppError) {
                    throw error;
                }
                const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
                throw new appError_1.AppError(message.message, 400);
            }
        });
    }
    async senderAdmPushNotification(manager, idTransacao) {
        const sqlGetTransaction = `
        SELECT T.IDTRANSACAO, L.DHINICIO, B.TAG AS BOX, F.GMT,
            MCM.DSMCM, MCM.IDMCM, U.NMUSUARIO, U.TELEFONE, I.DSINSTALL
        FROM MLTRANSACAO T WITH(NOLOCK)
        JOIN MLUSUARIO U WITH(NOLOCK) ON (T.IDUSUARIODEST = U.IDUSUARIO)
        JOIN MLLOCACAO L WITH(NOLOCK) ON (T.IDTRANSACAO = L.IDTRANSACAO)
        JOIN MLBOX B WITH(NOLOCK) ON (B.IDBOX = L.IDBOX)
        JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON (B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA)
        JOIN MLMODULE M WITH(NOLOCK) ON (UL.IDMODULE = M.IDMODULE)
        JOIN MLMCM MCM WITH(NOLOCK) ON (MCM.IDMCM = M.IDMCM)
        JOIN MLINSTALL I WITH(NOLOCK) ON (MCM.IDINSTALL = I.IDINSTALL)
        JOIN MLENDERECO E WITH(NOLOCK) ON (E.IDENDERECO = MCM.IDENDERECO)
        JOIN MLCIDADE C WITH(NOLOCK) ON (C.IDCIDADE = E.IDCIDADE)
        JOIN MLFUSOHORARIO F WITH(NOLOCK) ON (F.IDFUSOHORARIO = C.IDFUSOHORARIO)
        WHERE T.IDTRANSACAO = @0
        ORDER BY T.IDTRANSACAO DESC
    `;
        const txRows = await manager.query(sqlGetTransaction, [idTransacao]);
        if (!txRows || txRows.length === 0)
            return;
        const tx = txRows[0];
        const dataInicio = new Date(tx.DHINICIO);
        const dataFormatada = new Date(dataInicio.getTime() + (tx.GMT * 3600 * 1000));
        const format = (n) => String(n).padStart(2, '0');
        const dataStrFormatada = `${format(dataFormatada.getDate())}/${format(dataFormatada.getMonth() + 1)}/${dataFormatada.getFullYear()} às ${format(dataFormatada.getHours())}:${format(dataFormatada.getMinutes())}`;
        const msgFirebase = `ALERTA! A porta do Box ficou aberta após a operação de entrega. Acesse o menu Gestão para regularizar.\n\nID ${idTransacao}\nModulocker ${tx.DSINSTALL} : ${tx.DSMCM}\nNome ${tx.NMUSUARIO}\nBox ${tx.BOX}\nIniciada em ${dataStrFormatada}`;
        const sqlAdmins = `
        SELECT DISTINCT U5.IDUSUARIO, U5.TOKEN, U5.GUID, U5.TELEFONE, U5.SYSTEMOP
        FROM MLUSUARIO U5 WITH(NOLOCK)
        JOIN MLGRUPOUSUARIO_MLUSUARIO GU5 WITH(NOLOCK) ON (U5.IDUSUARIO = GU5.IDUSUARIO)
        WHERE 
        LEN(U5.TOKEN) > 15
        AND GU5.FLUSERADM = 1
        AND ((GU5.STUSUARIO = 0) OR (GU5.STUSUARIO IS NULL))
        AND GU5.IDGRUPOUSUARIO IN (
            SELECT GR.IDGRUPOUSUARIO
            FROM MLTRANSACAO T WITH(NOLOCK)
            JOIN MLLOCACAO L WITH(NOLOCK) ON (T.IDTRANSACAO = L.IDTRANSACAO)
            JOIN MLBOX B WITH(NOLOCK) ON (B.IDBOX = L.IDBOX)
            JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON (B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA)
            JOIN MLMODULE MD WITH(NOLOCK) ON (MD.IDMODULE = UL.IDMODULE)
            JOIN MLMCM M WITH(NOLOCK) ON (M.IDMCM = MD.IDMCM)
            JOIN MLMODULE MD1 WITH(NOLOCK) ON (M.IDMCM = MD1.IDMCM)
            JOIN MLUNIDADELOGICA UL1 WITH(NOLOCK) ON (UL1.IDMODULE = MD1.IDMODULE)
            JOIN MLGRUPOUSUARIO GR WITH(NOLOCK) ON (GR.IDUNIDADELOGICA = UL1.IDUNIDADELOGICA)
            WHERE T.IDTRANSACAO = @0
        )
        ORDER BY U5.TELEFONE
    `;
        const admins = await manager.query(sqlAdmins, [idTransacao]);
        const telefonesEnviados = new Set();
        const insertPromises = [];
        const isoDate = new Date().toISOString();
        const createdAt = Math.floor(Date.now() / 1000).toString();
        for (const adm of admins) {
            if (!telefonesEnviados.has(adm.TELEFONE)) {
                telefonesEnviados.add(adm.TELEFONE);
                const jsonBody = {
                    message: {
                        token: adm.TOKEN,
                        data: {
                            credentialType: "3",
                            title: "Alerta!",
                            body: msgFirebase,
                            transactionId: idTransacao.toString(),
                            locker: `${tx.DSINSTALL} : ${tx.DSMCM}`,
                            box: tx.BOX.toString(),
                            date: isoDate,
                            notificationId: (0, node_crypto_1.randomUUID)().toUpperCase(),
                            createdAt: createdAt,
                            user: tx.NMUSUARIO
                        }
                    }
                };
                insertPromises.push(manager.query(`
                    INSERT INTO MLQUEUECMD 
                    (HOST, URL, HEADER, BODY, PRIORITY, ATTEMPTS, DTCMD, IDMCM, IDTRANSACAO, IDUSUARIO) 
                    VALUES (@0, @1, @2, @3, 1, 0, GETUTCDATE(), @4, @5, @6)
                `, [
                    'https://fcm.googleapis.com',
                    '/v1/projects/modulocker-e063a/messages:send',
                    adm.TOKEN,
                    JSON.stringify(jsonBody),
                    tx.IDMCM,
                    idTransacao,
                    adm.IDUSUARIO
                ]));
            }
        }
        if (insertPromises.length > 0) {
            await Promise.all(insertPromises);
        }
    }
    async updateTransaction(dto) {
        const newStatus = translate_status_types_1.FsmToLegacyMapper[dto.status];
        return await this.dataSource.transaction(async (manager) => {
            try {
                const transacao = await manager.findOne(MlTransacao_entity_1.MlTransacao, {
                    where: { uuidTransacao: dto.uuidTransaction }
                });
                if (!transacao) {
                    throw new appError_1.AppError(`Transação com UUID ${dto.uuidTransaction} não encontrada.`, 404);
                }
                const oldStatus = transacao.stTransacao;
                transacao.stTransacao = newStatus;
                if (dto.dhValidity !== undefined && dto.dhValidity !== null) {
                    transacao.dhValidity = dto.dhValidity;
                }
                const transacaoSalva = await manager.save(transacao);
                const locacao = await manager.findOne(MlLocacao_entity_1.MlLocacao, {
                    where: { idTransacao: transacao.idTransacao }
                });
                if (locacao) {
                    locacao.dhFim = dto?.dhEnd ?? null;
                    await manager.save(locacao);
                }
                if (newStatus === 8 && oldStatus !== 8) {
                    await this.senderAdmPushNotification(manager, transacaoSalva.idTransacao).catch(err => {
                        console.error('Erro ao enviar notificação ADM:', err);
                    });
                }
                return {
                    idTransactionLegacy: transacaoSalva.idTransacao,
                    uuidTransaction: transacaoSalva.uuidTransacao,
                    dhStart: locacao?.dhInicio,
                    dhEnd: locacao?.dhFim,
                    status: dto.status
                };
            }
            catch (error) {
                if (error instanceof appError_1.AppError)
                    throw error;
                const message = mssql_error_translators_1.MssqlErrorTranslator.translate(error);
                throw new appError_1.AppError(message.message, 400);
            }
        });
    }
    async isTransactionFinished(uuidTransaction) {
        if ((!uuidTransaction) || (uuidTransaction.trim() === '')) {
            throw new appError_1.AppError(`uuidTransaction não informado`, 400);
        }
        const transacao = await this.mlTransacaoRepo.findOne({
            where: { uuidTransacao: uuidTransaction }
        });
        if (!transacao) {
            throw new appError_1.AppError(`Transação com UUID ${uuidTransaction} não encontrada.`, 404);
        }
        return transaction_types_1.FINISHED_TRANSACTION_STATUSES.has(transacao.stTransacao);
    }
    encryptString(psw) {
        try {
            const cipher = crypto.createCipheriv('aes-256-ecb', (0, chave_box_1.chaveBoxDelphi)(), null);
            cipher.setAutoPadding(false);
            const strBytes = Buffer.from(psw, 'utf8');
            const textLength = strBytes.length;
            const blocks = Math.ceil((textLength + 1) / 16);
            const bufferLength = blocks * 16;
            const buffer = Buffer.alloc(bufferLength, 0);
            strBytes.copy(buffer, 0);
            buffer[bufferLength - 1] = textLength;
            let encrypted = cipher.update(buffer, undefined, 'base64');
            encrypted += cipher.final('base64');
            return encrypted;
        }
        catch (error) {
            console.error("Erro ao encriptar:", error);
            return null;
        }
    }
    decryptString(encrypted) {
        try {
            if ((!encrypted) || (encrypted.trim() === ''))
                return null;
            const cipherBytes = Buffer.from(encrypted, 'base64');
            if ((cipherBytes.length === 0) || (cipherBytes.length % 16 !== 0))
                return null;
            const decipher = crypto.createDecipheriv('aes-256-ecb', (0, chave_box_1.chaveBoxDelphi)(), null);
            decipher.setAutoPadding(false);
            const buffer = Buffer.concat([decipher.update(cipherBytes), decipher.final()]);
            const textLength = buffer[buffer.length - 1];
            if (textLength >= buffer.length)
                return null;
            return buffer.subarray(0, textLength).toString('utf8');
        }
        catch (error) {
            console.error("Erro ao decriptar:", error);
            return null;
        }
    }
};
exports.TransactionService = TransactionService;
exports.TransactionService = TransactionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(MlTransacao_entity_1.MlTransacao, database_con_names_1.DatabaseConnection.Legacy)),
    __param(1, (0, typeorm_1.InjectRepository)(MlMcm_entity_1.MlMcm, database_con_names_1.DatabaseConnection.Legacy)),
    __param(2, (0, typeorm_1.InjectRepository)(MlUsuario_entity_1.MlUsuario, database_con_names_1.DatabaseConnection.Legacy)),
    __param(3, (0, typeorm_1.InjectRepository)(MlBox_entity_1.MlBox, database_con_names_1.DatabaseConnection.Legacy)),
    __param(4, (0, typeorm_1.InjectDataSource)(database_con_names_1.DatabaseConnection.Legacy)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], TransactionService);
//# sourceMappingURL=transaction.service.js.map