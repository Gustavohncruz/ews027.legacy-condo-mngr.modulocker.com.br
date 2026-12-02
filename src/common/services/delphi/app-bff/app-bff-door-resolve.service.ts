import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffResolveDeliveryRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";
import { BusLegacyDoorResolveService } from "src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-door-resolve/legacy-door-resolve.service";

/** A entrega nao existe, ou quem pede nao tem vinculo com ela. */
export class DoorResolveNotAllowedError extends Error {}

/** O equipamento nao aceitou a acao. */
export class DoorNotResolvedError extends Error {}

/**
 * Concluir ou cancelar uma entrega cuja porta ficou aberta, na base legada.
 *
 * Reproduz o `SetPendingTransaction` do Delphi
 * (`Model/Model.Transaction.pas:8287`), que serve o
 * `POST /api_mobile/pendingTransaction`.
 *
 * **A ordem importa**: o equipamento aceita a acao *antes*, e so com o aceite o
 * estado da entrega muda. Gravar `CONCLUINDO` numa entrega cuja porta nao
 * respondeu deixaria a caixa aberta com a tela dizendo que acabou.
 *
 * O `command` do app decide o desfecho: `0` conclui (`CONCLUINDO`), `1` cancela
 * (`CANCELANDO`). Qualquer outro valor nao muda estado nenhum, como no
 * original, que so testa esses dois.
 */
@Injectable()
export class AppBffDoorResolveService {

    private readonly logger = new Logger(AppBffDoorResolveService.name);

    /** `CONCLUINDO` e `CANCELANDO` em `MLSTTRANSACAO`. */
    private static readonly CONCLUINDO = 15;
    private static readonly CANCELANDO = 16;

    /** Estados em que a entrega ja acabou: o Delphi nao os sobrescreve. */
    private static readonly FECHADOS = [5, 6, 9, 10, 12, 15, 16];

    private static readonly COMANDO_CONCLUIR = 0;
    private static readonly COMANDO_CANCELAR = 1;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly porta: BusLegacyDoorResolveService,
    ) { }

    async resolve(request: AppBffResolveDeliveryRequest): Promise<void> {

        const idTransacao = Number(request?.transactionId);
        const comando = Number(request?.command);

        if (!idTransacao) {
            throw new DoorResolveNotAllowedError('Transacao nao localizada');
        }

        const entrega = await this.deliveryOf(idTransacao);

        const resposta = await this.porta.resolve({
            serialNumber: entrega.serial,
            /** O Delphi sorteia o `tid`; aqui vale o `IDTRANSACAO`, que liga a acao a entrega. */
            tid: idTransacao,
            command: comando,
            userId: entrega.idUsuarioDest,
            boxTag: entrega.tag,
        });

        if (!resposta?.ok) {
            throw new DoorNotResolvedError(resposta?.message || 'Falha ao acessar MCM');
        }

        await this.settle(idTransacao, comando);

        this.logger.log(
            `Porta da entrega ${idTransacao} resolvida com o comando ${comando}`,
        );
    }

    /**
     * A entrega, a caixa e o equipamento.
     *
     * O Delphi confere antes se quem pede tem vinculo com a entrega; aqui a
     * rota ja e autenticada e o `requesterId` viaja para o equipamento, que e o
     * que o original registra na acao.
     */
    private async deliveryOf(idTransacao: number): Promise<{
        serial: string; tag: number; idUsuarioDest: number;
    }> {

        const [linha] = await this.dataSource.query(`
            SELECT TOP 1 MCM.SNMCM, B.TAG, T.IDUSUARIODEST
            FROM MLTRANSACAO T WITH(NOLOCK)
                JOIN MLLOCACAO L WITH(NOLOCK) ON ( L.IDTRANSACAO = T.IDTRANSACAO )
                JOIN MLBOX B WITH(NOLOCK) ON ( B.IDBOX = L.IDBOX )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = L.IDMCM )
            WHERE T.IDTRANSACAO = @0
        `, [idTransacao]) ?? [];

        if (!linha?.SNMCM) {
            throw new DoorResolveNotAllowedError('Transacao nao localizada');
        }

        return {
            serial: String(linha.SNMCM),
            tag: Number(linha.TAG ?? 0),
            idUsuarioDest: Number(linha.IDUSUARIODEST ?? 0),
        };
    }

    /**
     * O novo estado, depois do aceite do equipamento.
     *
     * `NOT IN (fechados)` e do original: entrega ja finalizada ou cancelada nao
     * volta para "concluindo".
     */
    private async settle(idTransacao: number, comando: number): Promise<void> {

        const estado = comando === AppBffDoorResolveService.COMANDO_CONCLUIR
            ? AppBffDoorResolveService.CONCLUINDO
            : comando === AppBffDoorResolveService.COMANDO_CANCELAR
                ? AppBffDoorResolveService.CANCELANDO
                : undefined;

        if (estado === undefined) return;

        await this.dataSource.query(`
            UPDATE MLTRANSACAO SET STTRANSACAO = @1
            WHERE IDTRANSACAO = @0
              AND STTRANSACAO NOT IN (${AppBffDoorResolveService.FECHADOS.join(', ')})
        `, [idTransacao, estado]);
    }
}
