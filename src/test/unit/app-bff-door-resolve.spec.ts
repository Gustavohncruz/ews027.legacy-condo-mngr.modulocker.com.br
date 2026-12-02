import { DataSource } from 'typeorm';
import {
    AppBffDoorResolveService,
    DoorNotResolvedError,
    DoorResolveNotAllowedError,
} from 'src/common/services/delphi/app-bff/app-bff-door-resolve.service';
import { BusLegacyDoorResolveService } from 'src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-door-resolve/legacy-door-resolve.service';

/**
 * Concluir ou cancelar a entrega cuja porta ficou aberta, reproduzindo
 * `SetPendingTransaction` (`Model.Transaction.pas:8287`).
 *
 * ## O que precisa estar travado
 *
 * **O equipamento aceita antes do banco mudar.** Gravar `CONCLUINDO` numa
 * entrega cuja porta nao respondeu deixa a caixa aberta com a tela dizendo que
 * acabou.
 *
 * **`0` conclui, `1` cancela.** E o `command` que o app manda, e ele decide
 * entre `CONCLUINDO` e `CANCELANDO`. Trocar os dois fecha a entrega errada.
 *
 * **Entrega ja finalizada nao volta para "concluindo"** — o `NOT IN` dos
 * estados fechados e do original.
 */
describe('AppBffDoorResolveService', () => {

    const IDTRANSACAO = 2523021;
    const SERIAL = 'MLK-0001';
    const TAG = 7;

    let dataSource: { query: jest.Mock };
    let porta: { resolve: jest.Mock };
    let service: AppBffDoorResolveService;
    let escritas: { sql: string; params: unknown[] }[];
    let ordem: string[];

    beforeEach(() => {
        escritas = [];
        ordem = [];

        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                if (sql.includes('SELECT TOP 1')) {
                    return [{ SNMCM: SERIAL, TAG, IDUSUARIODEST: 900 }];
                }
                escritas.push({ sql, params });
                ordem.push('banco');
                return undefined;
            }),
        };

        porta = {
            resolve: jest.fn(async () => {
                ordem.push('equipamento');
                return { ok: true };
            }),
        };

        service = new AppBffDoorResolveService(
            dataSource as unknown as DataSource,
            porta as unknown as BusLegacyDoorResolveService,
        );
    });

    const pedido = (command: number) => ({
        transactionId: String(IDTRANSACAO), command, requesterId: '7770',
    });

    it('fala com o equipamento antes de tocar no banco', async () => {
        await service.resolve(pedido(0));

        expect(porta.resolve).toHaveBeenCalledWith({
            serialNumber: SERIAL, tid: IDTRANSACAO, command: 0, userId: 900, boxTag: TAG,
        });
        expect(ordem[0]).toBe('equipamento');
    });

    it('porta que nao responde nao muda estado nenhum', async () => {
        porta.resolve.mockResolvedValue({ ok: false, message: 'Falha ao acessar MCM' });

        await expect(service.resolve(pedido(0))).rejects.toBeInstanceOf(DoorNotResolvedError);
        expect(escritas).toHaveLength(0);
    });

    it('comando 0 conclui', async () => {
        await service.resolve(pedido(0));

        expect(escritas[0]?.params).toEqual([IDTRANSACAO, 15]);
    });

    it('comando 1 cancela', async () => {
        await service.resolve(pedido(1));

        expect(escritas[0]?.params).toEqual([IDTRANSACAO, 16]);
    });

    /** O original so testa `0` e `1`; qualquer outro nao muda estado. */
    it('comando desconhecido nao escreve, mas a acao ja foi ao equipamento', async () => {
        await service.resolve(pedido(9));

        expect(porta.resolve).toHaveBeenCalled();
        expect(escritas).toHaveLength(0);
    });

    it('entrega ja finalizada nao volta para concluindo', async () => {
        await service.resolve(pedido(0));

        expect(escritas[0]?.sql).toContain('STTRANSACAO NOT IN (5, 6, 9, 10, 12, 15, 16)');
    });

    it('transacao inexistente e recusada antes do equipamento', async () => {
        dataSource.query.mockResolvedValue([]);

        await expect(service.resolve(pedido(0)))
            .rejects.toBeInstanceOf(DoorResolveNotAllowedError);
        expect(porta.resolve).not.toHaveBeenCalled();
    });
});
