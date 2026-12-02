import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { senhaComoOBancoGuarda } from "src/common/services/delphi/crypto/pickup-password";
import {
    Dev027DeliveryCreateRequest,
    Dev027DeliveryCreateResult,
    Dev027DeliveryPickupRequest,
    Dev027MakeManagerRequest,
    Dev027ModulockerRequest,
    Dev027ModulockerResult,
    DevDeliveryState,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";

export class TestSupportNotFoundError extends Error {}

export class TestSupportBadRequestError extends Error {}

/**
 * O `STTRANSACAO` de cada estado da entrega de teste. A porta da entrega ainda
 * aberta nao tem par: o legado so' grava a transacao depois que a porta fecha.
 */
const STTRANSACAO: Partial<Record<DevDeliveryState, number>> = {
    [DevDeliveryState.waitingPickup]: 0,
    [DevDeliveryState.deliveryDoorLeftOpen]: 8,
    [DevDeliveryState.deliveryDoorError]: 7,
};

/**
 * O que a suite do app precisa e o app nao obtem pela API, so' em dev.
 *
 * Ver `TestSupportCodeStore` para o codigo do SMS.
 */
@Injectable()
export class TestSupportService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) {}

    async modulocker(request: Dev027ModulockerRequest): Promise<Dev027ModulockerResult> {

        const rows = await this.dataSource.query(`
            SELECT M.IDMCM, I.IDSITE, I.DSINSTALL, M.SNMCM
              FROM MLMCM M WITH(NOLOCK)
              JOIN MLINSTALL I WITH(NOLOCK) ON I.IDINSTALL = M.IDINSTALL
             WHERE M.IDMCM = @0`, [Number(request?.idMcm)]);

        if (!rows?.length) throw new TestSupportNotFoundError('IDMCM nao existe no legado');

        return {
            idMcm: Number(rows[0].IDMCM),
            idSite: rows[0].IDSITE,
            name: rows[0].DSINSTALL,
            serialNumber: rows[0].SNMCM,
        };
    }

    /**
     * O vinculo do morador com o modulocker vira de gestor, ativo.
     *
     * O morador ja precisa estar vinculado — e o cadastro pelo app que cria o
     * vinculo. O que o app nao faz e o `FLUSERADM` e o `FLMANAGEMENTAPP`, que
     * no legado vem do backoffice; sem o segundo, o SMS do app do gestor
     * responde 403.
     */
    async makeManager(request: Dev027MakeManagerRequest): Promise<void> {

        // A tabela tem gatilhos, e por isso o OUTPUT precisa de destino.
        const rows = await this.dataSource.query(`
            DECLARE @promovidos TABLE (IDUSUARIO INT);

            UPDATE GU SET GU.FLUSERADM = 1, GU.FLMANAGEMENTAPP = 1, GU.STUSUARIO = 0
            OUTPUT INSERTED.IDUSUARIO INTO @promovidos
              FROM MLGRUPOUSUARIO_MLUSUARIO GU
              JOIN MLGRUPOUSUARIO G ON G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO
              JOIN MLUNIDADELOGICA UL ON UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA
              JOIN MLMODULE MD ON MD.IDMODULE = UL.IDMODULE
             WHERE GU.IDUSUARIO = @0 AND MD.IDMCM = @1;

            SELECT IDUSUARIO FROM @promovidos`,
            [Number(request?.idUsuario), Number(request?.idMcm)]);

        if (!rows?.length) throw new TestSupportNotFoundError('O usuario nao tem vinculo com o modulocker');
    }

    /**
     * A transacao como o armario a deixaria: aguardando retirada, ou com a
     * porta pendente (8) ou em erro (7), que sao assunto do sindico.
     *
     * A senha vai cifrada com a ChaveBox, que e como o banco a guarda; quem a
     * traduz para o aparelho e a leitura do app.
     */
    async createDelivery(request: Dev027DeliveryCreateRequest): Promise<Dev027DeliveryCreateResult> {

        const idMcm = Number(request?.idMcm);
        const status = STTRANSACAO[request?.state ?? DevDeliveryState.waitingPickup];

        if (status === undefined) throw new TestSupportBadRequestError(`O legado nao tem o estado ${request?.state}`);

        const boxes = await this.dataSource.query(`
            SELECT TOP 1 B.IDBOX
              FROM MLBOX B WITH(NOLOCK)
              JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA
              JOIN MLMODULE M WITH(NOLOCK) ON M.IDMODULE = UL.IDMODULE
             WHERE M.IDMCM = @0`, [idMcm]);

        if (!boxes?.length) throw new TestSupportNotFoundError('Nenhuma caixa no modulocker');

        // A tabela tem gatilhos, e por isso o OUTPUT precisa de destino.
        const created = await this.dataSource.query(`
            DECLARE @criadas TABLE (IDTRANSACAO INT);

            INSERT INTO MLTRANSACAO
                (IDUSUARIODEST, DHTRANSACAO, TPTRANSACAO, FORMAENVIO, FORMARETIRADA,
                 ORIGEM, STTRANSACAO, PSW, DTSTTRANSACAO, UUIDTRANSACAO, ENTREGADOR,
                 DELIVERYMODE, FLGNOTIF, DHVALIDITY, OBS)
            OUTPUT INSERTED.IDTRANSACAO INTO @criadas
            VALUES (@0, GETUTCDATE(), 0, 0, 0, 0, @2, @1, GETUTCDATE(), NEWID(), 0, 0, 1,
                    DATEADD(day, 2, GETUTCDATE()), 'encomenda de teste');

            SELECT IDTRANSACAO FROM @criadas`,
            [Number(request?.idUsuario), senhaComoOBancoGuarda(String(request?.password ?? '')), status]);

        const idTransacao = Number(created[0].IDTRANSACAO);

        await this.dataSource.query(
            `INSERT INTO MLLOCACAO (IDTRANSACAO, IDBOX, IDMCM) VALUES (@0, @1, @2)`,
            [idTransacao, boxes[0].IDBOX, idMcm]);

        return { idTransacao };
    }

    /** Como a retirada do morador termina no armario. */
    async pickupDelivery(request: Dev027DeliveryPickupRequest): Promise<void> {

        await this.dataSource.query(
            `UPDATE MLTRANSACAO SET STTRANSACAO = 5, DTSTTRANSACAO = GETUTCDATE() WHERE IDTRANSACAO = @0`,
            [Number(request?.idTransacao)]);
    }
}
