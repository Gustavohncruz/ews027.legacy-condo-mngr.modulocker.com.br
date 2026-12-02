import { DataSource } from 'typeorm';
import {
    AppBffDeliveryCancelService,
    BoxNotReleasedError,
    CancelNotAllowedError,
} from 'src/common/services/delphi/app-bff/app-bff-delivery-cancel.service';
import { BusLegacyPurgeBoxService } from 'src/components/ec016.message.bus.modulocker.com.br/ews005/legacy-purge-box/legacy-purge-box.service';
import { BusFcmMessageService } from 'src/components/ec016.message.bus.modulocker.com.br/fcm-message/fcm-message.service';
import { BusWppMessageService } from 'src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service';

/**
 * O cancelamento de entrega pelo sindico, reproduzindo `CancelDelivery`
 * (`Model.Transaction.pas:612`).
 *
 * ## O que precisa estar travado
 *
 * **A caixa abre antes do banco mudar.** Cancelar no banco uma entrega cuja
 * porta continua trancada deixa a encomenda presa sem dono: o morador nao a ve
 * mais, e o sindico acha que resolveu. Este e o unico teste que separa esta
 * operacao de uma escrita comum.
 *
 * **Quem nao e administrador ativo daquele modulocker nao cancela**, e a recusa
 * nao chega a tocar no equipamento.
 *
 * **Entrega ja retirada nao vira cancelada** (`STTRANSACAO <> 5`), como no
 * original.
 *
 * **O WhatsApp de cancelamento segue as condicoes do Delphi** (`NOTIFYWPP`,
 * `FLGNOTIF` e `BLOCK WHATSAPP`), e nao sai para a entrega que estava com a
 * porta ou o box pendente.
 */
describe('AppBffDeliveryCancelService', () => {

    const IDTRANSACAO = 90001;
    const IDUSUARIO = 7770;
    const SERIAL = 'MLK-0001';
    const TAG = 12;

    let dataSource: { query: jest.Mock; createQueryRunner: jest.Mock };
    let fcm: { sendCancelDelivery: jest.Mock };
    let wpp: { sendCondoDeliveryCanceled: jest.Mock };
    let purgeBox: { purgeBox: jest.Mock };
    let service: AppBffDeliveryCancelService;
    let escritas: { sql: string; params: unknown[] }[];
    let ordem: string[];

    const linha = (extra: Record<string, unknown> = {}) => [{
        SNMCM: SERIAL, TAG, IDBOX: '29', DSMCM: 'Portaria', TOKEN: 'fcm-token',
        STTRANSACAO: 0, FLGNOTIF: 1, NMUSUARIO: 'ANA', TELEFONE: '5511999990000', NOTIFYWPP: 1,
        DSINSTALL: 'EDIFICIO OCEANIA', GMT: -3, BLOCKWHATSAPP: null,
        UUIDTRANSACAO: '300F23F2-92E3-4B2C-B1AB-897D67325D80',
        ...extra,
    }];

    beforeEach(() => {
        escritas = [];
        ordem = [];

        dataSource = {
            query: jest.fn(async () => linha()),
            createQueryRunner: jest.fn(() => ({
                connect: jest.fn(),
                startTransaction: jest.fn(),
                commitTransaction: jest.fn(),
                rollbackTransaction: jest.fn(),
                release: jest.fn(),
                query: jest.fn(async (sql: string, params: unknown[] = []) => {
                    escritas.push({ sql, params });
                    ordem.push('banco');
                    return undefined;
                }),
            })),
        };

        purgeBox = {
            purgeBox: jest.fn(async () => {
                ordem.push('equipamento');
                return { ok: true };
            }),
        };

        fcm = { sendCancelDelivery: jest.fn(async () => ({ success: true })) };
        wpp = { sendCondoDeliveryCanceled: jest.fn(async () => true) };

        service = new AppBffDeliveryCancelService(
            dataSource as unknown as DataSource,
            purgeBox as unknown as BusLegacyPurgeBoxService,
            fcm as unknown as BusFcmMessageService,
            wpp as unknown as BusWppMessageService,
        );
    });

    afterEach(() => jest.useRealTimers());

    const pedido = { transactionId: String(IDTRANSACAO), requesterId: String(IDUSUARIO) };

    it('libera a caixa antes de tocar no banco', async () => {
        await service.cancel(pedido);

        expect(purgeBox.purgeBox).toHaveBeenCalledWith({
            serialNumber: SERIAL, tid: IDTRANSACAO, box: TAG,
        });
        expect(ordem[0]).toBe('equipamento');
    });

    it('caixa que nao abre nao cancela nada no banco', async () => {
        purgeBox.purgeBox.mockResolvedValue({ ok: false, message: 'Falha ao acessar MCM' });

        await expect(service.cancel(pedido)).rejects.toBeInstanceOf(BoxNotReleasedError);
        expect(escritas).toHaveLength(0);
    });

    it('quem nao e administrador daquele modulocker nem chega ao equipamento', async () => {
        dataSource.query.mockResolvedValue([]);

        await expect(service.cancel(pedido)).rejects.toBeInstanceOf(CancelNotAllowedError);
        expect(purgeBox.purgeBox).not.toHaveBeenCalled();
    });

    it('corpo sem transacao ou sem quem pediu e recusado antes da consulta', async () => {
        await expect(service.cancel({ transactionId: '', requesterId: String(IDUSUARIO) }))
            .rejects.toBeInstanceOf(CancelNotAllowedError);

        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('avisa o morador com a credencial da entrega cancelada', async () => {
        await service.cancel(pedido);

        expect(fcm.sendCancelDelivery).toHaveBeenCalledWith(expect.objectContaining({
            token: 'fcm-token', credentialId: IDTRANSACAO, box: '29', locker: 'Portaria',
        }));
    });

    /** A caixa ja abriu e a entrega ja foi abortada: o aviso nao desfaz nada. */
    it('aviso que falha nao derruba o cancelamento', async () => {
        fcm.sendCancelDelivery.mockRejectedValue(new Error('ews003 fora do ar'));

        await expect(service.cancel(pedido)).resolves.toBeUndefined();
        expect(escritas.length).toBeGreaterThan(0);
    });

    it('manda o WhatsApp de cancelamento com o modulocker, a caixa e a hora do condominio', async () => {
        jest.useFakeTimers({ now: new Date('2026-11-10T20:44:00Z'), doNotFake: ['nextTick', 'setImmediate'] });

        await service.cancel(pedido);

        expect(wpp.sendCondoDeliveryCanceled).toHaveBeenCalledWith({
            to: '5511999990000',
            name: 'ANA',
            location: 'EDIFICIO OCEANIA : Portaria',
            box: String(TAG),
            date: '10/11/2026',
            time: '17:44',
            transactionId: '300f23f2-92e3-4b2c-b1ab-897d67325d80',
        });
    });

    /** O `transactionId` do ews003 e uuid: o `IDTRANSACAO` fazia o ews003 recusar a mensagem. */
    it('entrega sem UUIDTRANSACAO manda o WhatsApp sem transactionId', async () => {
        dataSource.query.mockResolvedValue(linha({ UUIDTRANSACAO: null }));

        await service.cancel(pedido);

        expect(wpp.sendCondoDeliveryCanceled.mock.calls[0][0]).not.toHaveProperty('transactionId');
    });

    it('a recusa do ews003 nao derruba o cancelamento', async () => {
        wpp.sendCondoDeliveryCanceled.mockResolvedValue(false);

        await expect(service.cancel(pedido)).resolves.toBeUndefined();
    });

    it.each([
        ['a porta pendente (7)', { STTRANSACAO: 7 }],
        ['o box pendente (8)', { STTRANSACAO: 8 }],
        ['o morador sem aviso por WhatsApp', { NOTIFYWPP: 0 }],
        ['a entrega sem notificacao', { FLGNOTIF: 0 }],
        ['o modulocker com BLOCK WHATSAPP', { BLOCKWHATSAPP: '1' }],
        ['o morador sem telefone', { TELEFONE: null }],
    ])('nao manda WhatsApp com %s', async (_caso, extra) => {
        dataSource.query.mockResolvedValue(linha(extra));

        await service.cancel(pedido);

        expect(wpp.sendCondoDeliveryCanceled).not.toHaveBeenCalled();
        expect(escritas.length).toBeGreaterThan(0);
    });

    it('WhatsApp que falha nao derruba o cancelamento', async () => {
        wpp.sendCondoDeliveryCanceled.mockRejectedValue(new Error('ews003 fora do ar'));

        await expect(service.cancel(pedido)).resolves.toBeUndefined();
        expect(fcm.sendCancelDelivery).toHaveBeenCalled();
    });

    it('morador sem token de push nao impede o cancelamento', async () => {
        dataSource.query.mockResolvedValue(linha({ TOKEN: null }));

        await service.cancel(pedido);

        expect(fcm.sendCancelDelivery).not.toHaveBeenCalled();
        expect(escritas.length).toBeGreaterThan(0);
    });

    it('a entrega ja retirada nao vira cancelada', async () => {
        await service.cancel(pedido);

        const transacao = escritas.find((e) => e.sql.includes('UPDATE MLTRANSACAO'));

        expect(transacao?.sql).toContain('STTRANSACAO <> @2');
        expect(transacao?.params).toEqual([IDTRANSACAO, 12, 5]);
    });

    it('fecha a locacao, aborta a transacao e registra o log', async () => {
        await service.cancel(pedido);

        expect(escritas.map((e) => e.sql.trim().split('\n')[0].trim())).toEqual([
            'UPDATE MLLOCACAO SET DHFIM = GETUTCDATE() WHERE IDTRANSACAO = @0',
            'UPDATE MLTRANSACAO',
            'INSERT INTO MLLOGTRANSACAO ( IDSTTRANSACAO, IDTRANSACAO, DHLOGTRANSACAO, OBS )',
        ]);
    });
});
