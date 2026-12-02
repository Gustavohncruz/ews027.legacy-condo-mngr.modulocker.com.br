import { DataSource } from 'typeorm';
import {
    LegacyDeliveryActionsService,
    LegacyDeliveryNotPickableError,
    LegacyDeliveryWithoutBoxError,
} from 'src/common/services/delphi/legacy-delivery/legacy-delivery-actions.service';
import { LegacyDeliveryQueryService } from 'src/common/services/delphi/legacy-delivery/legacy-delivery-query.service';
import { AppBffDeliveryCancelService } from 'src/common/services/delphi/app-bff/app-bff-delivery-cancel.service';
import { AppBffDeliveryRenewService } from 'src/common/services/delphi/app-bff/app-bff-delivery-renew.service';
import { AppBffAdminTicketService } from 'src/common/services/delphi/app-bff/app-bff-admin-ticket.service';
import { BusEzVaultService } from 'src/components/ec016.message.bus.modulocker.com.br/ews007/ez-vault/ez-vault.service';
import { BusWppMessageService } from 'src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service';
import { TransactionStatusLegacy } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types';

/**
 * As quatro operações do console sobre a encomenda do legado.
 *
 * ## O que precisa estar travado
 *
 * **Toda ação passa pelo escopo antes de tocar no legado.** A tradução do uuid
 * para o `IDTRANSACAO` acontece na consulta que já confere o condomínio da
 * sessão; nenhuma ação recebe o id do legado direto do cliente.
 *
 * **O operador de backoffice não tem linha em `MLUSUARIO`**, e a operação segue
 * com `IDUSUARIO` nulo em vez de apontar para outra pessoa. Quem executou fica
 * no audit log — é o que a coluna anulável do legado permite registrar sem
 * mentir.
 *
 * **A caixa sai da encomenda, e não do corpo da requisição**: deixar o cliente
 * escolher abriria a porta errada.
 */
describe('LegacyDeliveryActionsService', () => {

    const UUID = 'cccccccc-0000-4000-8000-000000000003';
    const IDTRANSACAO = 218881;
    const TAG = 12;

    const operador = { id: 'dddddddd-0000-4000-8000-000000000004', name: 'Fulano do Backoffice' };
    const escopo = ['aaaaaaaa-0000-4000-8000-000000000001'];

    let dataSource: { query: jest.Mock };
    let query: { findByUuid: jest.Mock };
    let cancelService: { cancelFromPlatform: jest.Mock };
    let renewService: { renewFromPlatform: jest.Mock };
    let ticketService: { collectFromPlatform: jest.Mock; addItemFromPlatform: jest.Mock };
    let ezVault: { createLegacyPickupExtendedTicket: jest.Mock };
    let wpp: { sendDeliveryPickupExtended: jest.Mock; sendDeliveryAvailableWithId: jest.Mock };
    let service: LegacyDeliveryActionsService;

    /** Por padrão o operador **não** existe no legado. */
    const comCadastroNoLegado = (idUsuario: number) =>
        dataSource.query.mockResolvedValue([{ IDUSUARIO: idUsuario }]);

    beforeEach(() => {

        dataSource = { query: jest.fn().mockResolvedValue([]) };

        query = {
            findByUuid: jest.fn().mockResolvedValue({ idTransacao: IDTRANSACAO, tag: TAG }),
        };

        cancelService = { cancelFromPlatform: jest.fn().mockResolvedValue(undefined) };
        renewService = { renewFromPlatform: jest.fn().mockResolvedValue({ deliveryId: String(IDTRANSACAO), notes: 'sem pressa', expiresAt: '2026-09-25T14:30:00.000Z' }) };
        ticketService = {
            collectFromPlatform: jest.fn().mockResolvedValue({ ticket: 'QR-COLETA', descr: 'ABERTURA SINDICO' }),
            addItemFromPlatform: jest.fn().mockResolvedValue({ ticket: 'QR-ITEM', descr: 'ABERTURA EMERGENCIAL' }),
        };

        ezVault = { createLegacyPickupExtendedTicket: jest.fn().mockResolvedValue({ ticket: 'QR-A55B' }) };
        wpp = {
            sendDeliveryPickupExtended: jest.fn().mockResolvedValue({ success: true }),
            sendDeliveryAvailableWithId: jest.fn().mockResolvedValue({ success: true }),
        };

        service = new LegacyDeliveryActionsService(
            dataSource as unknown as DataSource,
            query as unknown as LegacyDeliveryQueryService,
            cancelService as unknown as AppBffDeliveryCancelService,
            renewService as unknown as AppBffDeliveryRenewService,
            ticketService as unknown as AppBffAdminTicketService,
            ezVault as unknown as BusEzVaultService,
            wpp as unknown as BusWppMessageService,
        );
    });

    describe('escopo', () => {

        it.each([
            ['cancel', () => service.cancel(UUID, operador, escopo)],
            ['renew', () => service.renew(UUID, operador, escopo)],
            ['collect', () => service.collect(UUID, operador, escopo)],
            ['append', () => service.append(UUID, operador, escopo)],
        ])('%s resolve o id do legado pela consulta escopada', async (_nome, acao) => {

            await acao();

            expect(query.findByUuid).toHaveBeenCalledWith(UUID, escopo);
        });

        it('a recusa da consulta interrompe a ação antes de qualquer escrita', async () => {

            query.findByUuid.mockRejectedValue(new Error('Encomenda não localizada'));

            await expect(service.cancel(UUID, operador, escopo)).rejects.toThrow();
            expect(cancelService.cancelFromPlatform).not.toHaveBeenCalled();
        });
    });

    describe('cancelamento', () => {

        it('chama o serviço do legado com o id resolvido e identifica o operador', async () => {

            const resultado = await service.cancel(UUID, operador, escopo);

            const [id, descricao] = cancelService.cancelFromPlatform.mock.calls[0];

            expect(id).toBe(IDTRANSACAO);
            expect(descricao).toContain(operador.name);
            expect(descricao).toContain(operador.id);
            expect(resultado).toEqual({ id: UUID, legacyCode: IDTRANSACAO });
        });
    });

    describe('renovação', () => {

        it('enfileira pelo caminho do console, com a observação recebida', async () => {

            const resultado = await service.renew(UUID, operador, escopo, 'sem pressa');

            expect(renewService.renewFromPlatform).toHaveBeenCalledWith(IDTRANSACAO, 'sem pressa');
            expect(resultado.notes).toBe('sem pressa');
        });

        it('devolve a validade nova que o serviço calculou', async () => {

            const resultado = await service.renew(UUID, operador, escopo);

            expect(resultado.expiresAt).toBe('2026-09-25T14:30:00.000Z');
        });

        it('observação ausente vira texto vazio, e não undefined', async () => {

            await service.renew(UUID, operador, escopo);

            expect(renewService.renewFromPlatform).toHaveBeenCalledWith(IDTRANSACAO, '');
        });
    });

    describe('coleta e adição de item', () => {

        it('operador sem cadastro no legado opera com IDUSUARIO nulo', async () => {

            const resultado = await service.collect(UUID, operador, escopo);

            expect(ticketService.collectFromPlatform).toHaveBeenCalledWith(IDTRANSACAO, null, TAG);
            expect(resultado.ticket).toBe('QR-COLETA');
        });

        it('operador com cadastro no legado é reconhecido pelo uuid', async () => {

            comCadastroNoLegado(7770);

            await service.collect(UUID, operador, escopo);

            const [sql, params] = dataSource.query.mock.calls[0];

            expect(sql).toContain('UUIDUSUARIO = @0');
            expect(params).toEqual([operador.id]);
            expect(ticketService.collectFromPlatform).toHaveBeenCalledWith(IDTRANSACAO, 7770, TAG);
        });

        it('a adição de item segue o mesmo caminho', async () => {

            comCadastroNoLegado(7770);

            const resultado = await service.append(UUID, operador, escopo);

            expect(ticketService.addItemFromPlatform).toHaveBeenCalledWith(IDTRANSACAO, 7770, TAG);
            expect(resultado.ticket).toBe('QR-ITEM');
        });

        it('encomenda sem caixa recusa a operação em vez de mandar caixa zero', async () => {

            query.findByUuid.mockResolvedValue({ idTransacao: IDTRANSACAO, tag: null });

            await expect(service.collect(UUID, operador, escopo))
                .rejects.toBeInstanceOf(LegacyDeliveryWithoutBoxError);

            expect(ticketService.collectFromPlatform).not.toHaveBeenCalled();
        });
    });

    describe('retirada com extensão de prazo', () => {

        const HASH_DE_218881 = AppBffAdminTicketService.hash(IDTRANSACAO);

        const encomenda = (extra: Record<string, unknown> = {}) => ({
            idTransacao: IDTRANSACAO,
            uuidTransacao: UUID,
            idMcm: 20,
            snMcm: '0AD8DF00000001',
            tag: TAG,
            boxSize: 'M',
            unitText: 'Apto 101',
            condoDescription: 'Condomínio Sol',
            mcmDescription: 'Torre A',
            state: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
            expiresAt: new Date('2099-01-01T12:00:00Z'),
            ...extra,
        });

        beforeEach(() => {
            query.findByUuid.mockResolvedValue(encomenda());
            dataSource.query.mockResolvedValue([{ IDUSUARIODEST: 501, CAHTAVALIDITYMIN: 1440 }]);
        });

        it('pede ao ews007 o ticket com serial, destinatário, hash do IDTRANSACAO e a validade do modulocker', async () => {

            const resultado = await service.pickupExtended(UUID, escopo);

            expect(query.findByUuid).toHaveBeenCalledWith(UUID, escopo);
            expect(dataSource.query.mock.calls[0][1]).toEqual([IDTRANSACAO, 20]);
            expect(ezVault.createLegacyPickupExtendedTicket).toHaveBeenCalledWith({
                serialNumber: '0AD8DF00000001',
                userId: 501,
                transactionHash: HASH_DE_218881,
                extensionMinutes: 1440,
            });
            expect(resultado).toEqual({ id: UUID, legacyCode: IDTRANSACAO, ticket: 'QR-A55B' });
        });

        it.each([
            ['encerrada', TransactionStatusLegacy.FINALIZADA],
            ['coletada', TransactionStatusLegacy.COLETADA],
            ['com porta pendente', TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA],
        ])('recusa a encomenda %s sem chamar o ews007', async (_nome, state) => {

            query.findByUuid.mockResolvedValue(encomenda({ state }));

            await expect(service.pickupExtended(UUID, escopo))
                .rejects.toBeInstanceOf(LegacyDeliveryNotPickableError);
            expect(ezVault.createLegacyPickupExtendedTicket).not.toHaveBeenCalled();
        });

        it.each([
            ['sem destinatário', { IDUSUARIODEST: null, CAHTAVALIDITYMIN: 1440 }],
            ['sem validade no modulocker', { IDUSUARIODEST: 501, CAHTAVALIDITYMIN: null }],
        ])('recusa a encomenda %s', async (_nome, linha) => {

            dataSource.query.mockResolvedValue([linha]);

            await expect(service.pickupExtended(UUID, escopo))
                .rejects.toBeInstanceOf(LegacyDeliveryNotPickableError);
            expect(ezVault.createLegacyPickupExtendedTicket).not.toHaveBeenCalled();
        });

        it('falha quando o ews007 não devolve o ticket', async () => {

            ezVault.createLegacyPickupExtendedTicket.mockResolvedValue(undefined);

            await expect(service.pickupExtended(UUID, escopo)).rejects.toThrow('Falha ao gerar o QR code');
        });

        it('vencida vai pelo template de retirada com extensão, sem prazo no card', async () => {

            query.findByUuid.mockResolvedValue(encomenda({ state: TransactionStatusLegacy.AGUARDANDO_RETIRADA, expiresAt: new Date('2020-01-01T12:00:00Z') }));

            const resultado = await service.pickupExtendedByWhatsapp(UUID, { phone: '5511999990000', name: 'Maria' }, escopo);

            expect(wpp.sendDeliveryAvailableWithId).not.toHaveBeenCalled();
            expect(wpp.sendDeliveryPickupExtended).toHaveBeenCalledWith(expect.objectContaining({
                to: '5511999990000',
                name: 'Maria',
                box: String(TAG),
                size: 'M',
                complements: ['Apto 101'],
                expiresAt: '',
                qrcodeData: 'QR-A55B',
                location: 'Condomínio Sol: Torre A',
                operationCode: String(IDTRANSACAO),
                transactionId: UUID,
            }));
            expect(resultado).toEqual({ id: UUID, legacyCode: IDTRANSACAO });
        });

        it('vencida pelo estado também usa o template de retirada com extensão', async () => {

            query.findByUuid.mockResolvedValue(encomenda({ state: TransactionStatusLegacy.APRESENTADA_APOS_VALIDADE }));

            await service.pickupExtendedByWhatsapp(UUID, { phone: '5511999990000', name: 'Maria' }, escopo);

            expect(wpp.sendDeliveryPickupExtended).toHaveBeenCalledTimes(1);
        });

        it('no prazo vai o card regular com o prazo da encomenda', async () => {

            await service.pickupExtendedByWhatsapp(UUID, { phone: '5511999990000', name: 'Maria' }, escopo);

            expect(wpp.sendDeliveryPickupExtended).not.toHaveBeenCalled();
            expect(wpp.sendDeliveryAvailableWithId).toHaveBeenCalledWith(expect.objectContaining({
                qrcodeData: 'QR-A55B',
                expiresAt: expect.stringMatching(/\d{2}\/\d{2}\/\d{4}/),
            }));
        });

        it('falha quando o WhatsApp recusa', async () => {

            wpp.sendDeliveryAvailableWithId.mockResolvedValue({ success: false });

            await expect(service.pickupExtendedByWhatsapp(UUID, { phone: '5511999990000', name: 'Maria' }, escopo))
                .rejects.toThrow('Falha ao enviar o QR code por WhatsApp');
        });
    });
});
