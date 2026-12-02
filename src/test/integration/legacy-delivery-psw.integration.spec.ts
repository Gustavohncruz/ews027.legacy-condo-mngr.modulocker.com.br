import { TransactionService } from 'src/common/services/delphi/transaction/transaction.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    CONDO_PSW_UUID,
    PSW_CIFRADA_A,
    PSW_CIFRADA_B,
    PSW_CLARA_A,
    PSW_CLARA_B,
    TRANSACAO_COM_PSW,
    TRANSACAO_COM_PSW_FINALIZADA,
    TRANSACAO_PSW_CORROMPIDA,
    TRANSACAO_SEM_PSW,
    seedDeliveryPsw,
} from '../fixtures/legacy-delivery-psw.fixture';

/**
 * T22 — a senha legada da encomenda chega decifrada, contra **MSSQL real** via
 * Testcontainers (PROTOCOLO §5, §5.3).
 *
 * Duas coisas se provam aqui:
 *
 * 1. `decryptString` é a inversa **exata** de `encryptString`, inclusive nas
 *    fronteiras de bloco, e o criptograma tem o tamanho que o padding do Delphi
 *    produz. (A conferência contra criptograma **real** do Delphi é validação
 *    única fora do repositório, declarada no PR — §5.4. Senha de retirada é
 *    credencial e não entra no Git.);
 * 2. `readDeliveries` devolve `psw` em texto claro no item da página, e devolve
 *    `undefined` quando não há senha legível, sem derrubar a página.
 *
 * ## Por que os tamanhos 1, 15, 16, 17, 31 e 32
 *
 * O padding do `encryptString` **não é PKCS#7**: ele reserva sempre 1 byte para
 * o tamanho — `ceil((len + 1) / 16) * 16` — e grava `len` no último byte do
 * último bloco. As consequências só aparecem nas bordas:
 *
 * | texto | bytes cifrados | último byte |
 * |---|---|---|
 * | 1 | 16 | 1 |
 * | 15 | 16 | 15 — o bloco fica **cheio**, com o tamanho ocupando o único byte livre |
 * | 16 | **32** — e não 16 | 16 |
 * | 17 | 32 | 17 |
 * | 31 | 32 | 31 |
 * | 32 | **48** | 32 |
 *
 * Uma inversa que lesse o tamanho pela conta do PKCS#7 (`16 − último byte`)
 * devolveria texto errado **sem lançar exceção** para todos eles. É por isso que
 * a asserção é de igualdade com o original, e não "não lançou".
 */

jest.setTimeout(600_000);

describe('senha legada da encomenda · MLTRANSACAO.PSW (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let transactions: TransactionService;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        transactions = harness.moduleRef.get(TransactionService);
        await seedDeliveryPsw(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    const ler = async () =>
        harness.reader.readDeliveries({ uuidInstall: CONDO_PSW_UUID, offset: 0, limit: 50 });

    describe('decryptString é a inversa de encryptString', () => {

        // As seis fronteiras de bloco — ver o docblock da suíte
        it.each([1, 15, 16, 17, 31, 32])(
            'roundtrip preserva um texto de %i caractere(s)',
            (length) => {
                const original = 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6'.slice(0, length);

                expect(original).toHaveLength(length);
                expect(transactions.decryptString(transactions.encryptString(original))).toBe(original);
            },
        );

        /**
         * O tamanho **cifrado** também é conferido: é ele que denuncia um
         * padding trocado por PKCS#7, em que 16 caracteres caberiam em 16 bytes.
         */
        it.each([[1, 16], [15, 16], [16, 32], [17, 32], [31, 32], [32, 48]])(
            'texto de %i caractere(s) ocupa %i bytes cifrados',
            (length, bytes) => {
                const original = 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6'.slice(0, length);

                expect(Buffer.from(transactions.encryptString(original), 'base64')).toHaveLength(bytes);
            },
        );

        it('roundtrip preserva a senha de 6 dígitos, que é o caso real do legado', () => {
            for (const senha of ['000000', '778899', '424242', '999999']) {
                expect(transactions.decryptString(transactions.encryptString(senha))).toBe(senha);
            }
        });

        /**
         * Vetor fixo: o criptograma é constante no fixture, não recalculado
         * aqui. Uma mudança acidental na cifra (chave, modo, padding) quebra
         * este teste mesmo que `encrypt` e `decrypt` mudem juntos — que é o
         * furo do roundtrip.
         *
         * **A prova de que a cifra é a do Delphi não mora aqui**, e sim na
         * validação única contra criptograma real, feita fora do repositório e
         * declarada no PR (§5.4). Senha de retirada é credencial e não entra
         * no histórico do Git — decisão de 2026‑08‑07.
         */
        it('decifra o vetor fixo do fixture', () => {
            expect(transactions.decryptString(PSW_CIFRADA_A)).toBe(PSW_CLARA_A);
            expect(transactions.decryptString(PSW_CIFRADA_B)).toBe(PSW_CLARA_B);
        });

        it('recifra o texto claro no mesmo criptograma — a cifra é determinística (ECB)', () => {
            expect(transactions.encryptString(PSW_CLARA_A)).toBe(PSW_CIFRADA_A);
            expect(transactions.encryptString(PSW_CLARA_B)).toBe(PSW_CIFRADA_B);
        });

        it('devolve null em vez de lançar para entrada ausente ou que não é criptograma', () => {
            expect(transactions.decryptString(null)).toBeNull();
            expect(transactions.decryptString(undefined)).toBeNull();
            expect(transactions.decryptString('')).toBeNull();
            expect(transactions.decryptString('   ')).toBeNull();
            // base64 válido, mas 9 bytes: não é múltiplo do bloco
            expect(transactions.decryptString('QUJDREVGR0hJ')).toBeNull();
            expect(transactions.decryptString('nao-e-base64-valido!!')).toBeNull();
        });
    });

    describe('readDeliveries devolve a senha em texto claro', () => {

        it('a pendente traz `psw` decifrada', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_COM_PSW);

            expect(item.psw).toBe(PSW_CLARA_A);
        });

        it('a finalizada também traz — o campo não depende do status', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_COM_PSW_FINALIZADA);

            expect(item.psw).toBe(PSW_CLARA_B);
        });

        /**
         * `undefined`, e não `''`: o contrato é opcional, e um `''` chegaria ao
         * ews006 como "senha vazia" em vez de "sem senha legada" — que é o que
         * faz o trigger gerar a senha como sempre gerou.
         */
        it('`PSW` nula vira campo ausente, não string vazia', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_SEM_PSW);

            expect(item.psw).toBeUndefined();
        });

        it('`PSW` ilegível não derruba a página — a encomenda entra sem senha', async () => {
            const page = await ler();
            const item = page.items.find((row) => row.idTransacao === TRANSACAO_PSW_CORROMPIDA);

            expect(item).toBeDefined();
            expect(item.psw).toBeUndefined();
            // as outras três continuam na página
            expect(page.items).toHaveLength(4);
        });

        /** R2 — a leitura não escreve: a coluna do Delphi continua cifrada */
        it('não reescreve MLTRANSACAO.PSW no legado (R2)', async () => {
            await ler();

            const [row] = await harness.dataSource.query(
                `SELECT PSW FROM MLTRANSACAO WHERE IDTRANSACAO = ${TRANSACAO_COM_PSW}`,
            );

            expect(row.PSW).toBe(PSW_CIFRADA_A);
        });
    });
});
