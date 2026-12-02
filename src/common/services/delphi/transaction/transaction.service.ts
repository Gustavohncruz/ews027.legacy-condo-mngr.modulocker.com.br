import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { DataSource, EntityManager, In, Repository } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlUsuario } from "src/common/models/delphi/MlUsuario/MlUsuario.entity";
import { AppError } from "src/common/exceptions/appError";
import { TransactionInsertDTO } from "src/common/controllers/transaction/types/transaction-insert.dto";
import { MlTransacao } from "src/common/models/delphi/MlTransacao/MlTransacao.entity";
import { TransactionUpdateDTO } from "src/common/controllers/transaction/types/transaction-update.dto";
import { MlBox } from "src/common/models/delphi/MlBox/MlBox.entity";
import { MlLocacao } from "src/common/models/delphi/MlLocacao/MlLocacao.entity";
import { MlCredencial } from "src/common/models/delphi/MlCredencial/MlCredencial.entity";
import { FsmToLegacyMapper } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/translate-status-types";
import { FINISHED_TRANSACTION_STATUSES } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types";
import * as crypto from 'crypto';
import { uuidEquals } from "src/common/helper/uuid-compare.helper";
import { getUtcDate } from "src/common/helper/utcDate.helper";
import { TransactionInsertResponse } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/transaction-response.interface";
import { chaveBoxDelphi } from "src/common/services/delphi/crypto/chave-box";
import { randomUUID } from 'node:crypto';

@Injectable()
export class TransactionService extends ListAndCountService<MlTransacao> {

    protected entityClass: any;

    constructor(
        @InjectRepository(MlTransacao, DatabaseConnection.Legacy)
        private readonly mlTransacaoRepo: Repository<MlTransacao>,
        @InjectRepository(MlMcm, DatabaseConnection.Legacy)
        private readonly mlMcmRepo: Repository<MlMcm>,
        @InjectRepository(MlUsuario, DatabaseConnection.Legacy)
        private readonly mlUsuarioRepo: Repository<MlUsuario>,
        @InjectRepository(MlBox, DatabaseConnection.Legacy)
        private readonly mlBoxRepo: Repository<MlBox>,
        @InjectDataSource(DatabaseConnection.Legacy)
        private dataSource: DataSource
    ) {
        super();
        this.repository = mlTransacaoRepo;
        this.entityClass = MlTransacao;
        this.relations = [

        ]
    }

    /**
     * @brief Insere Transação
     */
    async insertTransaction(dto: TransactionInsertDTO): Promise<TransactionInsertResponse> {

        if ((!dto.uuidTransaction) || (dto.uuidTransaction.trim() === '')) {
            throw new AppError(`uuidTransaction não informado`, 400);
        }

        // Se a transação já existe, retorna o sucesso
        const transacaoExistente = await this.mlTransacaoRepo.findOne({
            where: { uuidTransacao: dto.uuidTransaction }
        });

        if (transacaoExistente) {

            const updateDto = new TransactionUpdateDTO();
            updateDto.uuidTransaction = dto.uuidTransaction;
            updateDto.dhEnd = dto.dhEnd;
            updateDto.status = dto.status;
            updateDto.dhValidity = dto.dhValidity;

            return await this.updateTransaction(updateDto);
        }

        const mcm = await this.mlMcmRepo.findOne({
            where: { snMcm: dto.snMcm }
        });

        if (!mcm) throw new AppError(`Modulocker inválido ${dto.snMcm}`, 400);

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
            throw new AppError(`Box ${dto.tag} não encontrado para o Modulocker ${dto.snMcm}`, 400);
        }

        if (!dto.users || dto.users.length === 0) {
            throw new AppError('A transação exige pelo menos um usuário.', 400);
        }

        const uuidUsers = dto.users.map(user => user.uuidUser);

        const usuarios = await this.mlUsuarioRepo.find({
            where: { uuidUsuario: In(uuidUsers) }
        });

        // Validar se TODOS os usuários enviados existem no banco
        const missingUuids = uuidUsers.filter(
            uuid => !usuarios.some(u => uuidEquals(uuid, u.uuidUsuario))
        );

        if (missingUuids.length > 0) {

            const uniqueMissingUuids = [...new Set(missingUuids)];
            throw new AppError(`Os seguintes usuários não foram encontrados: ${uniqueMissingUuids.join(', ')}`, 400);
        }

        const firstUser = dto.users[0];
        const firstUsuario = usuarios.find(u => uuidEquals(u.uuidUsuario, firstUser.uuidUser));
        const firstPsw = firstUser.psw;
        const firstQrCode = firstUser.qrCode;
        const newStatus = FsmToLegacyMapper[dto.status];

        return await this.dataSource.transaction(async (manager) => {
            try {

                const transacao = new MlTransacao();
                transacao.flgNotif = 1;
                transacao.uuidTransacao = dto.uuidTransaction;
                transacao.idUsuarioDest = firstUsuario.idUsuario;
                transacao.deliveryMode = dto.deliveryMode;
                transacao.entregador = dto.deliveryPerson;
                transacao.dhComm = getUtcDate();
                transacao.dhTransacao = dto.dhStart;
                transacao.obs = dto.obs;

                if (dto.dhValidity !== undefined && dto.dhValidity !== null) {
                    transacao.dhValidity = dto.dhValidity;
                }

                transacao.stTransacao = FsmToLegacyMapper[dto.status];
                transacao.psw = this.encryptString(firstPsw);

                const transacaoSalva = await manager.save(transacao);

                const locacao = new MlLocacao();
                locacao.idMcm = mcm.idMcm;
                locacao.idBox = box.idBox;
                locacao.dhInicio = dto.dhStart;
                locacao.dhFim = dto?.dhEnd ?? null;
                locacao.idTransacao = transacaoSalva.idTransacao;
                locacao.qrCode = firstQrCode;

                await manager.save(locacao);

                const listUsers: any[] = [];

                for (const user of dto.users) {
                    // Encontrar o usuário correspondente no banco para pegar a PK (IDUSUARIO)
                    const usuario = usuarios.find(u => uuidEquals(u.uuidUsuario, user.uuidUser));

                    if (usuario) {
                        let psw = this.encryptString(user.psw);

                        if (dto.deliveryMode === 1 || dto.deliveryPerson === 1) {

                            const credencial = new MlCredencial();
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

                if (newStatus === 8 ) {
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

            } catch (error) {

                if (error instanceof AppError) {
                    throw error;
                }

                const message = MssqlErrorTranslator.translate(error);
                throw new AppError(message.message, 400);
            }
        });
    }

    private async senderAdmPushNotification(manager: EntityManager, idTransacao: number): Promise<void> {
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
        if (!txRows || txRows.length === 0) return;

        const tx = txRows[0];
        const dataInicio = new Date(tx.DHINICIO);

        //Calcula hora com GMT
        const dataFormatada = new Date(dataInicio.getTime() + (tx.GMT * 3600 * 1000));

        //Formatação simplificada de data
        const format = (n: number) => String(n).padStart(2, '0');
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
        const telefonesEnviados = new Set<string>();
        const insertPromises = []; // Usado para paralelizar os Inserts
        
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
                            notificationId: randomUUID().toUpperCase(),
                            createdAt: createdAt,
                            user: tx.NMUSUARIO
                        }
                    }
                };

                // Adiciona a Promise no Array ao invés de rodar 'await'
                insertPromises.push(
                    manager.query(`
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
                    ])
                );
            }
        }

        // Resolve todas as inserções na tabela no banco simultaneamente
        if (insertPromises.length > 0) {
            await Promise.all(insertPromises);
        }
    }

    /**
     * @brief Atualiza Transação
     */
    async updateTransaction(dto: TransactionUpdateDTO): Promise<any> {
        const newStatus = FsmToLegacyMapper[dto.status];

        return await this.dataSource.transaction(async (manager) => {
            try {                
                const transacao = await manager.findOne(MlTransacao, {
                    where: { uuidTransacao: dto.uuidTransaction }
                });

                if (!transacao) {
                    throw new AppError(`Transação com UUID ${dto.uuidTransaction} não encontrada.`, 404);
                }

                const oldStatus = transacao.stTransacao;
                transacao.stTransacao = newStatus;

                if (dto.dhValidity !== undefined && dto.dhValidity !== null) {
                    transacao.dhValidity = dto.dhValidity;
                }

                const transacaoSalva = await manager.save(transacao);

                const locacao = await manager.findOne(MlLocacao, {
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

            } catch (error) {
                if (error instanceof AppError) throw error;

                const message = MssqlErrorTranslator.translate(error);
                throw new AppError(message.message, 400);
            }
        });
    }

    /**
     * @brief Verifica se a transação está finalizada
     * @param uuidTransaction uuid da transação (transactionId)
     * @returns true quando o status atual é um dos estados finalizados
     */
    async isTransactionFinished(uuidTransaction: string): Promise<boolean> {

        if ((!uuidTransaction) || (uuidTransaction.trim() === '')) {
            throw new AppError(`uuidTransaction não informado`, 400);
        }

        const transacao = await this.mlTransacaoRepo.findOne({
            where: { uuidTransacao: uuidTransaction }
        });

        if (!transacao) {
            throw new AppError(`Transação com UUID ${uuidTransaction} não encontrada.`, 404);
        }

        return FINISHED_TRANSACTION_STATUSES.has(transacao.stTransacao);
    }

    encryptString(psw: string): string | null {
        try {
            const cipher = crypto.createCipheriv('aes-256-ecb', chaveBoxDelphi(), null);

            // Desliga o padding automático do Node
            cipher.setAutoPadding(false);

            const strBytes = Buffer.from(psw, 'utf8');
            const textLength = strBytes.length;

            // Calculamos a quantidade de blocos de 16 bytes necessários.
            // Reservamos sempre 1 byte no final para armazenar o tamanho da string.
            const blocks = Math.ceil((textLength + 1) / 16);
            const bufferLength = blocks * 16;

            // Cria um buffer preenchido com zeros (\0)
            const buffer = Buffer.alloc(bufferLength, 0);

            // Copia a senha para o começo do buffer
            strBytes.copy(buffer, 0);

            // O último byte exato do bloco recebe o tamanho da string!
            buffer[bufferLength - 1] = textLength;

            // Encripta o buffer finalizado
            let encrypted = cipher.update(buffer, undefined, 'base64');
            encrypted += cipher.final('base64');

            return encrypted;
        } catch (error) {
            console.error("Erro ao encriptar:", error);
            return null;
        }
    }

    /**
     * @brief Inversa exata de {@link encryptString} — decifra a senha do Delphi.
     *
     * @param encrypted `MLTRANSACAO.PSW` / `MLCREDENCIAL.PSW`, base64
     * @returns o texto claro, ou `null` quando não há o que decifrar ou o valor
     *          não é um criptograma válido desta cifra
     *
     * ## O padding é próprio, e é onde isto quebra se estiver errado
     *
     * O `encryptString` **não** usa PKCS#7: ele reserva **sempre 1 byte** para o
     * tamanho — `ceil((len + 1) / 16) * 16` — zera o buffer, copia o texto no
     * início e grava `len` no **último byte do último bloco**. Por isso:
     *
     * - 15 caracteres cabem em 1 bloco (15 + 1 = 16);
     * - **16 caracteres ocupam 2 blocos** (16 + 1 = 17 ⇒ 32 bytes), e não 1;
     * - o tamanho vem do último byte, nunca de `buffer.length`.
     *
     * Ler o tamanho como "16 − último byte" (a conta do PKCS#7) daria 10 para um
     * texto de 6 caracteres e devolveria lixo **sem lançar exceção** — é o modo
     * de falha silenciosa que a suíte cobre em 1, 15, 16, 17, 31 e 32
     * caracteres, exatamente as fronteiras de bloco.
     *
     * `setAutoPadding(false)` é obrigatório dos dois lados: com o padding
     * automático ligado o Node validaria PKCS#7 no fim e recusaria todo
     * criptograma do Delphi.
     *
     * ## Coerência com o `encryptString`
     *
     * Mesma `CHAVE_BOX` — desde a T24 a **única** do serviço inteiro, em
     * `services/delphi/crypto/chave-box.ts`, lida por `chaveBoxDelphi()` no
     * ponto de uso para que nem este service retenha o buffer —,
     * mesmo modo AES‑256‑ECB sem IV, mesmo tratamento de erro: devolve `null` em vez de
     * lançar, porque o chamador — a leitura da importação — não pode derrubar
     * uma página de 1.000 encomendas por causa de uma senha corrompida.
     */
    decryptString(encrypted: string): string | null {
        try {
            if ((!encrypted) || (encrypted.trim() === '')) return null;

            const cipherBytes = Buffer.from(encrypted, 'base64');

            // Criptograma de ECB é múltiplo do bloco e nunca vazio. Sem esta
            // guarda, um valor que não é base64 vira um buffer curto e o
            // `decipher.final()` estouraria com "wrong final block length".
            if ((cipherBytes.length === 0) || (cipherBytes.length % 16 !== 0)) return null;

            const decipher = crypto.createDecipheriv('aes-256-ecb', chaveBoxDelphi(), null);

            // Desliga o padding automático do Node — o padding aqui é próprio
            decipher.setAutoPadding(false);

            const buffer = Buffer.concat([decipher.update(cipherBytes), decipher.final()]);

            // O último byte exato do bloco carrega o tamanho da string
            const textLength = buffer[buffer.length - 1];

            // O tamanho declarado tem de caber no buffer, e sobra sempre pelo
            // menos o byte do próprio tamanho. Fora disso, o que se decifrou não
            // foi produzido por `encryptString` — devolver o prefixo seria
            // inventar uma senha.
            if (textLength >= buffer.length) return null;

            return buffer.subarray(0, textLength).toString('utf8');
        } catch (error) {
            console.error("Erro ao decriptar:", error);
            return null;
        }
    }

}