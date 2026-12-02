import { LegacyDeliveryViewAssembler } from 'src/common/services/delphi/legacy-delivery/legacy-delivery-view.assembler';
import { legacyDeliveryActions } from 'src/common/constants/legacy-delivery-state';
import { DeliveryActions } from 'src/components/ec010.types.modulocker.com.br/ews006/delivery/delivery-actions.enum';
import { TransactionStatusLegacy } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/transaction/types/transaction-types';

/**
 * A encomenda do legado no formato da tela do ews006.
 *
 * ## O que precisa estar travado
 *
 * **Paridade de campo**: quem desenha a linha não sabe de qual base ela veio.
 *
 * **O número do estado viaja junto do rótulo.** O agrupamento perde informação
 * — `CANCELADA` e `CANCELADA_PELO_BACKOFFICE` recebem a mesma etiqueta —, e é o
 * número que o suporte pergunta ao telefone.
 *
 * **Campo sem equivalente sai `null`, não inventado.** `pickedBy`,
 * `collectedBy` e `canceledBy` são os casos: o legado registra o estado, não
 * quem o produziu.
 */
describe('LegacyDeliveryViewAssembler', () => {

    const assembler = new LegacyDeliveryViewAssembler();

    const linha = (over: Record<string, unknown> = {}) => ({
        idTransacao: 218881,
        uuidTransacao: 'cccccccc-0000-4000-8000-000000000003',
        uuidInstall: 'aaaaaaaa-0000-4000-8000-000000000001',
        condoDescription: 'Condomínio A',
        idMcm: 5,
        snMcm: 'MLK-0001',
        mcmDescription: 'Portaria',
        tag: 12,
        boxSize: 'GRANDE',
        recipientName: 'ANA SOUZA',
        recipientPhone: '5511999999999',
        unitText: 'APARTAMENTO 302 BLOCO B',
        state: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
        createdAt: new Date('2026-09-01T10:00:00Z'),
        closedAt: null,
        pickedAt: null,
        collectedAt: null,
        canceledAt: null,
        lastEventAt: new Date('2026-09-01T10:05:00Z'),
        expiresAt: new Date('2099-01-01T00:00:00Z'),
        stateChangedAt: new Date('2026-09-01T10:05:00Z'),
        deliveryMode: 1,
        carrier: 0,
        obs: 'CORREIOS',
        ...over,
    }) as never;

    it('traduz a linha para o formato da listagem', () => {

        const view = assembler.buildListItemView(linha());

        expect(view).toMatchObject({
            id: 'cccccccc-0000-4000-8000-000000000003',
            legacyCode: 218881,
            condoId: 'aaaaaaaa-0000-4000-8000-000000000001',
            condoDescription: 'Condomínio A',
            mlSN: 'MLK-0001',
            mlDescription: 'Portaria',
            tag: 12,
            size: 'GRANDE',
            transactionState: 'WAITING_PICKUP',
            status: { code: 'WAITING_PICKUP', label: 'Aguardando retirada' },
            legacyState: { code: 0, name: 'AGUARDANDO_RETIRADA' },
            deliveredAt: new Date('2026-09-01T10:00:00Z'),
            lastEventAt: new Date('2026-09-01T10:05:00Z'),
            deliveryMode: { code: 1, label: 'Entrega por unidade' },
            finished: false,
            expired: false,
            unit: 'APARTAMENTO 302 BLOCO B',
            description: 'CORREIOS',
            recipient: { name: 'ANA SOUZA', phone: '5511999999999' },
        });
    });

    it('o que o legado não tem sai nulo, e não omitido', () => {

        const view = assembler.buildListItemView(linha());

        expect(view).toMatchObject({
            code: null,
            fsmState: null,
            boxState: null,
            pickedBy: null,
            collectedBy: null,
            canceledBy: null,
        });
    });

    /**
     * O agrupamento segue o fonte do Delphi: o 10 expira junto com o 0 e é para
     * ele que vai o aviso ao morador, então está na porta; 15 e 16 são passos
     * intermediários, ainda com a encomenda dentro; o 5 é a retirada.
     */
    it.each([
        [TransactionStatusLegacy.AGUARDANDO_RETIRADA, 'WAITING_PICKUP'],
        [TransactionStatusLegacy.CONCLUIDO_PELO_APP, 'WAITING_PICKUP'],
        [TransactionStatusLegacy.RENOVACAO_EM_ANDAMENTO, 'WAITING_PICKUP'],
        [TransactionStatusLegacy.CONCLUINDO, 'WAITING_PICKUP'],
        [TransactionStatusLegacy.CANCELANDO, 'WAITING_PICKUP'],
        [TransactionStatusLegacy.EXPIRADA, 'EXPIRED'],
        [TransactionStatusLegacy.RETIRADA_PELO_USUARIO, 'PICKED'],
        [TransactionStatusLegacy.FINALIZADA, 'PICKED'],
        [TransactionStatusLegacy.COLETADA, 'COLLECTED'],
        [TransactionStatusLegacy.CANCELADA_PELO_BACKOFFICE, 'CANCELED'],
        [TransactionStatusLegacy.APROVACAO_PENDENTE_BOX_ABERTO, 'EXCEPTION_DOOR_LEFT_OPEN'],
    ])('estado %i vira %s na tela', (state, esperado) => {

        const view = assembler.buildListItemView(linha({ state }));

        expect(view.transactionState).toBe(esperado);
        expect(view.legacyState).toEqual({ code: state, name: TransactionStatusLegacy[state] });
    });

    it('validade vencida marca expirada — mas só enquanto a encomenda está na porta', () => {

        const vencida = assembler.buildListItemView(
            linha({ expiresAt: new Date('2020-01-01T00:00:00Z') }),
        );
        const retirada = assembler.buildListItemView(
            linha({ expiresAt: new Date('2020-01-01T00:00:00Z'), state: TransactionStatusLegacy.FINALIZADA }),
        );

        expect(vencida.expired).toBe(true);
        expect(vencida.finished).toBe(false);
        expect(retirada.expired).toBe(false);
        expect(retirada.finished).toBe(true);
    });

    it('o detalhe acrescenta a trilha, com o estado de cada passo', () => {

        const view = assembler.buildDetailView(linha(), [{
            idLogTransacao: 10,
            idStTransacao: TransactionStatusLegacy.AGUARDANDO_RETIRADA,
            nome: 'AGUARDANDO RETIRADA',
            dhLogTransacao: new Date('2026-09-01T10:05:00Z'),
            obs: null,
        }] as never);

        expect(view.steps).toEqual([{
            step: 'AGUARDANDO RETIRADA',
            legacyState: { code: 0, name: 'AGUARDANDO_RETIRADA' },
            order: 10,
            at: new Date('2026-09-01T10:05:00Z'),
            notes: null,
        }]);
    });
});

/**
 * O resultado do último pedido de renovação, que a tela lê no detalhe: a
 * renovação responde antes de a fila do Delphi falar com o armário.
 */
describe('LegacyDeliveryViewAssembler — última renovação', () => {

    const assembler = new LegacyDeliveryViewAssembler();

    const linha = {
        idTransacao: 218881, uuidTransacao: 'cccccccc-0000-4000-8000-000000000003',
        state: TransactionStatusLegacy.RENOVACAO_EM_ANDAMENTO, finished: false,
    } as never;

    const comando = (over: Record<string, unknown> = {}) => ({
        stCmd: 0,
        attempts: 0,
        requestedAt: new Date('2026-09-22T14:16:40Z'),
        finishedAt: null,
        responseCode: 0,
        responseMessage: null,
        ...over,
    }) as never;

    it('sem comando na fila, sai nulo', () => {

        expect(assembler.buildDetailView(linha, []).lastRenewal).toBeNull();
    });

    it('comando esperando a vez é pendente, ainda sem resposta', () => {

        expect(assembler.buildDetailView(linha, [], comando()).lastRenewal).toEqual({
            status: 'pending',
            queueState: 0,
            attempts: 0,
            requestedAt: new Date('2026-09-22T14:16:40Z'),
            finishedAt: null,
            response: null,
        });
    });

    it('o armário aceitou: concluída, com a resposta dele', () => {

        const view = assembler.buildDetailView(linha, [], comando({
            stCmd: 4, attempts: 1, finishedAt: new Date('2026-09-22T14:16:45Z'),
            responseCode: 200, responseMessage: '{"statuscode":200,"reasonstring":"ok"}',
        }));

        expect(view.lastRenewal).toMatchObject({
            status: 'done',
            response: { code: 200, message: '{"statuscode":200,"reasonstring":"ok"}' },
        });
    });

    it('a fila desistiu: falha, com o motivo para a tela explicar', () => {

        const view = assembler.buildDetailView(linha, [], comando({
            stCmd: 8, attempts: 2, responseCode: 504, responseMessage: 'Gateway Timeout',
        }));

        expect(view.lastRenewal).toMatchObject({
            status: 'failed',
            attempts: 2,
            response: { code: 504, message: 'Gateway Timeout' },
        });
    });
});

describe('legacyDeliveryActions', () => {

    it('encomenda aberta oferece as cinco operações', () => {

        expect(legacyDeliveryActions(TransactionStatusLegacy.AGUARDANDO_RETIRADA))
            .toEqual(expect.arrayContaining([
                DeliveryActions.CancelDelivery,
                DeliveryActions.Renew,
                DeliveryActions.Collect,
                DeliveryActions.Append,
                DeliveryActions.PickupExtended,
            ]));
    });

    it('encomenda encerrada não oferece nenhuma', () => {

        expect(legacyDeliveryActions(TransactionStatusLegacy.COLETADA)).toEqual([]);
        expect(legacyDeliveryActions(TransactionStatusLegacy.FINALIZADA)).toEqual([]);
        expect(legacyDeliveryActions(TransactionStatusLegacy.CANCELADA_APP)).toEqual([]);
    });

    it('porta pendente só admite resolver a caixa', () => {

        expect(legacyDeliveryActions(TransactionStatusLegacy.AGUARDANDO_RESOLUCAO_PORTA))
            .toEqual([DeliveryActions.Append]);
    });

    it('estado ausente não oferece ação — e não quebra a linha', () => {
        expect(legacyDeliveryActions(null)).toEqual([]);
    });
});
