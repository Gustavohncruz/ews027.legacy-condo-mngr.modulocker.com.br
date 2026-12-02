import { LegacyDeliveryPageRequestInterface } from 'src/components/ec010.types.modulocker.com.br/ews027/legacy-import/legacy-delivery-page.interface';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_R9_UUID,
    MCM_R9,
    R9_DELIVERY_MODE,
    R9_ENTREGADOR,
    R9_OBS,
    TRANSACAO_ANTIGA_PARADA,
    TRANSACAO_ANTIGA_STATUS_RECENTE,
    TRANSACAO_RECENTE,
    seedDeliveryWatermark,
} from '../fixtures/legacy-delivery-watermark.fixture';

/**
 * T21a — marca d'água de reconciliação de encomenda, contra **MSSQL real** via
 * Testcontainers (PROTOCOLO §5, §5.3).
 *
 * Duas coisas se provam aqui, e a segunda é a razão de ser da task (T21 §6.3):
 *
 * 1. `dtStTransacao`, `entregador`, `deliveryMode` e `obs` chegam no item da
 *    página — e chegam **nulos quando são nulos**, sem valor inventado (R9);
 * 2. `sinceStatusChange` recorta por `MLTRANSACAO.DTSTTRANSACAO` e o `since`
 *    continua recortando por `MLTRANSACAO.DHTRANSACAO`.
 *
 * A distinção não é acadêmica: 99,96% das transações de QA estão pendentes e
 * `DTSTTRANSACAO > DHTRANSACAO` em 9.324 de 9.324 linhas. Uma transação criada
 * há dois anos cujo estado mudou ontem é **invisível** para um `since` de ontem,
 * e é exatamente ela que a releitura incremental precisa alcançar.
 *
 * O teste é montado para que um `sinceStatusChange` aplicado sobre a coluna
 * errada **reprove**: a `ANTIGA_STATUS_RECENTE` só entra no recorte se a coluna
 * consultada for `DTSTTRANSACAO`.
 */

jest.setTimeout(600_000);

/** Janela de recorte — depois do último câmbio da antiga? não. Antes? sim. */
const JANELA = '2026-08-01T00:00:00.000Z';

describe('readDeliveries · marca d\'água de DTSTTRANSACAO (integração · MSSQL)', () => {

    let harness: Ews027Harness;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        await seedDeliveryWatermark(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    // Tipado pelo contrato do ec010 de propósito: se `sinceStatusChange` não
    // existisse na `LegacyDeliveryPageRequestInterface`, esta suíte nem compilaria.
    const ler = async (extra: Partial<LegacyDeliveryPageRequestInterface> = {}) =>
        harness.reader.readDeliveries({ uuidInstall: CONDO_R9_UUID, offset: 0, limit: 50, ...extra });

    describe('os quatro campos da transação no item da página', () => {

        it('traz `dtStTransacao`, `entregador`, `deliveryMode` e `obs` com o dado semeado', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_ANTIGA_STATUS_RECENTE);

            expect(item.dtStTransacao).toBe('2026-08-06T22:15:00.000Z');
            expect(item.entregador).toBe(R9_ENTREGADOR);
            expect(item.deliveryMode).toBe(R9_DELIVERY_MODE);
            expect(item.obs).toBe(R9_OBS);

            // o que já viajava continua viajando, na mesma linha
            expect(item.dhTransacao).toBe('2024-05-10T09:00:00.000Z');
            expect(item.stTransacao).toBe(0);
            expect(item.snMcm).toBe(MCM_R9);
            expect(item.tag).toBe(11);
        });

        /**
         * `DTSTTRANSACAO` é o **último câmbio de status**, não a criação: é a
         * própria premissa da marca d'água. Aqui a diferença é de dois anos.
         */
        it('`dtStTransacao` é posterior a `dhTransacao` — não é a data de criação', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_ANTIGA_STATUS_RECENTE);

            expect(new Date(item.dtStTransacao).getTime())
                .toBeGreaterThan(new Date(item.dhTransacao).getTime());
        });

        /** R9 — ausência é `null`, nunca `0` nem `''` inventados pelo assembler */
        it('devolve os quatro campos nulos quando o legado não os preencheu', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_RECENTE);

            expect(item.entregador).toBeNull();
            expect(item.deliveryMode).toBeNull();
            expect(item.obs).toBeNull();
            // `DTSTTRANSACAO` não é nulo em nenhuma das 9.324 linhas de QA
            expect(item.dtStTransacao).toBe('2026-08-05T18:30:00.000Z');
        });
    });

    /** A pagina comeca pelas mais novas: `ORDER BY T.IDTRANSACAO DESC`. */
    describe('`sinceStatusChange` recorta por DTSTTRANSACAO', () => {

        it('sem recorte, a página traz as três transações do install', async () => {
            const page = await ler();

            expect(page.total).toBe(3);
            expect(page.items.map((row) => row.idTransacao)).toEqual([
                TRANSACAO_ANTIGA_PARADA,
                TRANSACAO_RECENTE,
                TRANSACAO_ANTIGA_STATUS_RECENTE,
            ]);
        });

        /**
         * A asserção central da T21a. A `ANTIGA_STATUS_RECENTE` foi **criada em
         * 2024**; se o filtro caísse em `DHTRANSACAO`, ela não estaria aqui.
         */
        it('traz a transação antiga cujo status mudou dentro da janela', async () => {
            const page = await ler({ sinceStatusChange: JANELA });

            expect(page.items.map((row) => row.idTransacao)).toEqual([
                TRANSACAO_RECENTE,
                TRANSACAO_ANTIGA_STATUS_RECENTE,
            ]);
            expect(page.total).toBe(2);
            // criada dois anos antes da janela e ainda assim dentro do recorte
            const antiga = page.items.find((row) => row.idTransacao === TRANSACAO_ANTIGA_STATUS_RECENTE);
            expect(new Date(antiga.dhTransacao).getTime())
                .toBeLessThan(new Date(JANELA).getTime());
        });

        it('deixa de fora a transação cujo status não mudou desde a janela', async () => {
            const page = await ler({ sinceStatusChange: JANELA });

            expect(page.items.map((row) => row.idTransacao)).not.toContain(TRANSACAO_ANTIGA_PARADA);
        });
    });

    describe('`since` continua recortando por DHTRANSACAO — sem regressão', () => {

        /**
         * O espelho do teste acima, e a prova de não-regressão: **a mesma
         * janela**, o mesmo dado, e a `ANTIGA_STATUS_RECENTE` some. Se o `since`
         * tivesse migrado para `DTSTTRANSACAO`, este teste reprovaria.
         */
        it('não traz a transação antiga, por mais recente que seja o câmbio de status', async () => {
            const page = await ler({ since: JANELA });

            expect(page.items.map((row) => row.idTransacao)).toEqual([TRANSACAO_RECENTE]);
            expect(page.total).toBe(1);
        });

        it('traz por criação o que o recorte de status também traria, quando as duas datas coincidem na janela', async () => {
            const porCriacao = await ler({ since: '2024-01-01T00:00:00.000Z' });

            expect(porCriacao.items.map((row) => row.idTransacao)).toEqual([
                TRANSACAO_ANTIGA_PARADA,
                TRANSACAO_RECENTE,
                TRANSACAO_ANTIGA_STATUS_RECENTE,
            ]);
        });

        /** Os dois recortes são independentes e se conjugam por `AND` */
        it('combina `since` e `sinceStatusChange`, cada um sobre a sua coluna', async () => {
            const page = await ler({ since: '2024-01-01T00:00:00.000Z', sinceStatusChange: JANELA });

            expect(page.items.map((row) => row.idTransacao)).toEqual([
                TRANSACAO_RECENTE,
                TRANSACAO_ANTIGA_STATUS_RECENTE,
            ]);

            const impossivel = await ler({ since: JANELA, sinceStatusChange: '2026-08-06T00:00:00.000Z' });

            // criada depois de 01/08 **e** com status mudado depois de 06/08: nenhuma
            expect(impossivel.items).toEqual([]);
            expect(impossivel.total).toBe(0);
        });
    });

    /** R2 — o recorte novo não deixou de ser leitura pura */
    it('não escreve nada em MLTRANSACAO ao aplicar os recortes', async () => {
        const contar = async () => {
            const [{ total }] = await harness.dataSource.query('SELECT COUNT(*) total FROM MLTRANSACAO');
            return Number(total);
        };
        const antes = await contar();

        await ler({ sinceStatusChange: JANELA });
        await ler({ since: JANELA });
        await ler({ sinceStatusChange: JANELA, onlyPending: true });

        expect(await contar()).toBe(antes);
    });
});
