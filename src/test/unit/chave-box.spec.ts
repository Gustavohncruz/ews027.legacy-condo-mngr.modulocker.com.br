import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { chaveBoxDelphi } from 'src/common/services/delphi/crypto/chave-box';
import { TransactionService } from 'src/common/services/delphi/transaction/transaction.service';
import { ModulockerService } from 'src/common/services/delphi/modulocker/modulocker.service';

/**
 * T24 — a `CHAVE_BOX` tem **uma definição só**, e é bit a bit a de antes.
 * 2026-08-12 — e **não existe mais um buffer de origem** que alguém possa
 * corromper: a chave passou de constante exportada a `chaveBoxDelphi()`, que
 * devolve um `Buffer` novo a cada chamada.
 *
 * ## Por que a asserção é sobre o valor, e não sobre o tipo
 *
 * Esta chave falha em silêncio. Trocado um byte, `decryptString` devolve `null`
 * ou lixo **sem lançar**, a página de encomendas continua respondendo, e toda
 * senha de retirada importada do legado fica errada até alguém reclamar no
 * armário. Um teste que verificasse "compila", "é um Buffer" ou "não lançou"
 * passaria com a chave errada — ou seja, não protegeria nada.
 *
 * O que se asserta aqui, então:
 *
 * 1. o **SHA-256** do valor, contra um literal fixado — qualquer alteração de
 *    um byte reprova. É a asserção original da T24, intocada;
 * 2. que duas chamadas devolvem o **mesmo conteúdo em objetos diferentes**, e
 *    que escrever no buffer de uma chamada **não contamina** a seguinte nem a
 *    cifra do service — é o que prova que o compartilhamento mutável sumiu;
 * 3. que **nenhum dos dois services retém a chave em campo** — a duplicação da
 *    T24 voltaria por essa porta, agora como referência de vida longa;
 * 4. que existe **uma única definição** da chave em todo o `src`.
 *
 * ## O que substituiu a asserção de identidade da T24
 *
 * A T24 assertava `(service as any).CHAVE_BOX).toBe(CHAVE_BOX_DELPHI)` — os
 * dois services apontando para o **mesmo** Buffer. Essa era exatamente a
 * propriedade que a decisão de 2026-08-12 removeu: objeto único é objeto
 * corrompível, e um hash no load do módulo (a proposta recusada) rodaria antes
 * de qualquer escrita. O item 3 é a inversão dela — não mais "apontam para o
 * mesmo", e sim "não guardam nenhum". O item 1, que é o que protege o valor,
 * não mudou uma vírgula.
 *
 * ## Por que o hash, e não a chave
 *
 * A chave é credencial e não se escreve em teste, log ou relatório (PROTOCOLO
 * §6, §6.1). O SHA-256 identifica o valor sem revelá-lo, e serve exatamente ao
 * propósito: é sensível a um bit.
 *
 * ## O que este arquivo **não** cobre
 *
 * O caminho `aes-256-cbc` do `ModulockerService.processKeepAlive` **não tem
 * teste hoje** — nem antes da T24, nem depois. Ele depende de `MLMCMPARAMETER`
 * semeado e de um IV aleatório, e criar essa cobertura está fora do escopo da
 * T24. O que se prova aqui sobre ele é o que dá para provar honestamente: que
 * ele lê a mesma chave única (item 2) e que essa chave é aceita pelo modo CBC.
 *
 * Do lado ECB a cobertura de comportamento é real e vive em
 * `src/test/integration/legacy-delivery-psw.integration.spec.ts` (T22), que
 * confere criptograma fixo contra MSSQL real — e que segue verde, sem uma
 * linha alterada, depois da T24.
 */

/**
 * SHA-256 do valor que a chave tinha em `origin/devel` **antes** da T24, medido
 * nas duas cópias então existentes (`transaction.service.ts` e
 * `modulocker.service.ts`), que eram byte-idênticas entre si.
 *
 * Este literal é o contrato da task. Se ele precisar mudar, é porque a chave
 * mudou — e aí não é manutenção de teste, é incidente.
 */
const SHA256_ESPERADO = '56b367d7248ec935aea982fa0ef0a0aac77898ac8aecb396857568c7b17806a1';

const sha256 = (buffer: Buffer): string => crypto.createHash('sha256').update(buffer).digest('hex');

/**
 * `true` se alguma propriedade própria do objeto guarda um `Buffer` cujo
 * conteúdo é a chave. Varre por **hash**, não por nome de campo: renomear
 * `CHAVE_BOX` para outra coisa não escapa da asserção.
 */
const retemAChave = (alvo: object): boolean =>
    Object.values(alvo).some((valor) => Buffer.isBuffer(valor) && sha256(valor) === SHA256_ESPERADO);

describe('CHAVE_BOX · ponto único da chave AES do Delphi (T24)', () => {

    describe('o valor é bit a bit o de antes', () => {

        it('tem o SHA-256 fixado — um byte diferente reprova', () => {
            expect(sha256(chaveBoxDelphi())).toBe(SHA256_ESPERADO);
        });

        /**
         * 32 bytes é o que `aes-256-*` exige. Não é redundante com o hash: é o
         * que diz *por que* o hash é o que é, e um truncamento acidental
         * reprova aqui com uma mensagem legível em vez de um hash trocado.
         *
         * Assertar `.length` e não o Buffer é deliberado: num `toHaveLength`
         * que reprova, o jest serializa o objeto **recebido** e os bytes da
         * chave iriam para o log do CI.
         */
        it('tem exatamente 32 bytes', () => {
            expect(Buffer.isBuffer(chaveBoxDelphi())).toBe(true);
            expect(chaveBoxDelphi().length).toBe(32);
        });

        /**
         * O Node recusa chave de tamanho errado com `Invalid key length`. Os
         * dois modos continuam separados de propósito (ECB sem IV na transação,
         * CBC com IV no modulocker) — o que se confere é que a chave **única**
         * serve aos dois, que é a premissa da deduplicação.
         */
        it('é aceita pelos dois modos que o serviço usa', () => {
            expect(() => crypto.createCipheriv('aes-256-ecb', chaveBoxDelphi(), null)).not.toThrow();
            expect(() => crypto.createCipheriv('aes-256-cbc', chaveBoxDelphi(), crypto.randomBytes(16))).not.toThrow();
        });
    });

    describe('cada chamada devolve um Buffer só do chamador', () => {

        /**
         * As duas metades da garantia, e nenhuma vale sozinha: só "conteúdo
         * igual" passaria com a constante compartilhada de antes; só "objetos
         * diferentes" passaria com a chave errada.
         *
         * `a.equals(b)` e não `toEqual(b)` de propósito: num `toEqual` que
         * reprova, o jest serializa os dois buffers e os bytes da chave iriam
         * para o log do CI. Comparar o booleano não revela nada.
         */
        it('duas chamadas: mesmo conteúdo, objetos distintos', () => {
            const primeira = chaveBoxDelphi();
            const segunda = chaveBoxDelphi();

            expect(primeira.equals(segunda)).toBe(true);
            expect(primeira).not.toBe(segunda);
        });

        /**
         * O risco que a decisão de 2026-08-12 fechou, encenado: um `Buffer` não
         * se congela (`Object.freeze` não impede escrita por índice num
         * TypedArray), então na constante compartilhada esta escrita teria
         * corrompido **todo** consumidor até o fim do processo — e um hash
         * calculado no load do módulo já teria rodado, sem ver nada.
         */
        it('escrever no buffer devolvido não contamina a próxima chamada', () => {
            const emprestado = chaveBoxDelphi();
            emprestado[0] ^= 0xFF;
            emprestado.fill(0, 1);

            expect(sha256(chaveBoxDelphi())).toBe(SHA256_ESPERADO);
        });

        /**
         * A mesma prova, ponta a ponta pelo consumidor: a cifra do service tem
         * de continuar produzindo o criptograma de sempre depois de alguém
         * estragar um buffer que a função devolveu. Compara-se o base64 do
         * criptograma — do lado da senha sintética, nunca da chave.
         *
         * A conferência do SHA-256 **depois** do `fill(0)` não é decorativa: sem
         * ela o teste dependeria da ordem de execução. Num desenho com buffer
         * compartilhado, um teste anterior já teria zerado a origem, o `antes`
         * nasceria da chave corrompida e a comparação passaria — verde por
         * contaminação. Medido: sem esta linha, a mutação "devolver sempre o
         * mesmo buffer" **não** derrubava este teste.
         */
        it('escrever no buffer devolvido não muda o que o service cifra', () => {
            const service = new TransactionService(null, null, null, null, null);
            const antes = service.encryptString('senha-sintetica');

            expect(antes).not.toBeNull();

            chaveBoxDelphi().fill(0);

            expect(sha256(chaveBoxDelphi())).toBe(SHA256_ESPERADO);
            expect(service.encryptString('senha-sintetica')).toBe(antes);
        });
    });

    describe('nenhum service retém a chave', () => {

        /**
         * Os services são instanciados **sem DI**: os dois construtores só
         * fazem `super()` e atribuições de campo, então repositório nulo basta
         * para inspecionar os campos. Nada aqui abre conexão.
         *
         * Até 2026-08-12 os dois guardavam `private readonly CHAVE_BOX`, e a
         * T24 assertava que os dois campos eram o **mesmo** objeto. Campo é
         * referência de vida longa: quem escrevesse nele corromperia o service
         * pelo resto do processo. A asserção inverteu — a chave é lida por
         * `chaveBoxDelphi()` no ponto de uso e não sobra em lugar nenhum.
         */
        it('TransactionService não guarda a chave em campo', () => {
            const service = new TransactionService(null, null, null, null, null);

            expect(retemAChave(service)).toBe(false);
        });

        it('ModulockerService não guarda a chave em campo', () => {
            const service = new ModulockerService(null, null, null, null, null, null, null);

            expect(retemAChave(service)).toBe(false);
        });
    });

    describe('não existe uma segunda definição', () => {

        /**
         * Varre o `src` inteiro atrás de **qualquer** literal de bytes em hex —
         * `Buffer.from([0x..])`, `new Uint8Array([0x..])`, array solto — e
         * compara o hash de cada um com o esperado. Não há fragmento da chave
         * neste arquivo: o que se procura é um hash, não um trecho.
         *
         * É o item de DoD "uma ocorrência da definição da chave em todo o
         * `src`" automatizado, para que a duplicação não volte em silêncio.
         */
        it('a chave aparece uma única vez, e é no ponto compartilhado', () => {
            const raiz = path.resolve(__dirname, '../..');
            const arquivos: string[] = [];

            const walk = (dir: string): void => {
                for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
                    const full = path.join(dir, entry.name);
                    if (entry.isDirectory()) walk(full);
                    else if (full.endsWith('.ts')) arquivos.push(full);
                }
            };
            walk(raiz);

            const ocorrencias: string[] = [];

            for (const arquivo of arquivos) {
                const conteudo = fs.readFileSync(arquivo, 'utf8');

                for (const bloco of conteudo.match(/\[[^[\]]*0x[0-9A-Fa-f]{2}[^[\]]*\]/g) ?? []) {
                    const bytes = bloco.match(/0x[0-9A-Fa-f]{1,2}\b/g) ?? [];
                    if (bytes.length !== chaveBoxDelphi().length) continue;

                    const candidato = Buffer.from(bytes.map((byte) => parseInt(byte, 16)));
                    if (sha256(candidato) === SHA256_ESPERADO) ocorrencias.push(path.relative(raiz, arquivo));
                }
            }

            expect(ocorrencias).toEqual(['common/services/delphi/crypto/chave-box.ts']);
        });
    });
});
