/**
 * @file Ponto **único** da `CHAVE_BOX` — a chave AES-256 do Delphi (T24).
 *
 * Até a T24 esta chave existia em **duas cópias byte-idênticas**, em
 * `transaction.service.ts` e em `modulocker.service.ts`. Duas cópias de um
 * segredo é uma promessa de que um dia alguém altera uma e esquece a outra —
 * e esta chave é do tipo que **falha em silêncio** (ver abaixo). Aqui ela é
 * uma só; os dois services chamam esta função.
 *
 * ## Quem usa, e em que modo — os modos continuam separados
 *
 * | Consumidor | Modo | IV |
 * |---|---|---|
 * | `TransactionService.encryptString` / `decryptString` | `aes-256-ecb` | nenhum |
 * | `ModulockerService.processKeepAlive` | `aes-256-cbc` | aleatório, embutido no payload |
 *
 * A T24 deduplicou **a chave e só a chave**. Unificar as funções de cifra é
 * outra coisa: os modos são diferentes, o padding é diferente (o do
 * `encryptString` não é PKCS#7 — reserva 1 byte para o tamanho), e juntá-las
 * teria risco desproporcional ao ganho. Elas ficam onde estão.
 *
 * ## ⚠️ Alterar um byte daqui não quebra nada visivelmente
 *
 * É o que torna este valor perigoso. Com a chave errada, `decryptString`
 * devolve `null` ou lixo **sem lançar**, a página de encomendas continua
 * respondendo, e **toda senha de retirada importada do legado fica errada**,
 * em silêncio, até alguém reclamar no armário. Por isso
 * `src/test/unit/chave-box.spec.ts` asserta o **SHA-256** deste valor contra
 * um literal fixado: qualquer alteração de um byte reprova a suíte.
 *
 * ## Por que é uma função, e não uma constante exportada
 *
 * Até 2026-08-12 isto era `export const CHAVE_BOX_DELPHI = Buffer.from([…])`,
 * "só de leitura por convenção". Convenção era tudo que havia: um `Buffer` não
 * dá para congelar de verdade — `Object.freeze` não impede escrita por índice
 * num TypedArray —, e o mesmo objeto era compartilhado pelos dois services, de
 * modo que **uma escrita acidental em qualquer um deles corromperia os dois de
 * uma vez**, em silêncio, pelo resto do processo.
 *
 * A função fecha esse caminho pela raiz: **não existe mais um buffer de
 * origem**. O literal de bytes vive **dentro do corpo da função**, então cada
 * chamada constrói o array e o `Buffer` do zero e entrega ao chamador um objeto
 * que só ele tem. Quem escrever no buffer que recebeu estraga a própria cópia,
 * que morre no fim da operação de cifra; a chamada seguinte continua correta.
 *
 * Manter o literal num `const` de módulo — `Buffer.from(BYTES)` sobre um array
 * no topo do arquivo — reintroduziria o mesmo problema uma casa adiante: o
 * array seria de novo um objeto mutável de vida longa, agora sem nem o aviso
 * de "só de leitura por convenção". Por isso ele está onde está.
 *
 * **Corolário para quem chama:** chame no ponto de uso, como argumento de
 * `createCipheriv`/`createDecipheriv`. Guardar o retorno num campo de service
 * ou num `const` de módulo recria a referência de vida longa que esta função
 * existe para não haver — e `src/test/unit/chave-box.spec.ts` reprova se algum
 * dos dois services voltar a reter a chave em campo.
 *
 * O custo é um array de 32 posições e uma cópia de 32 bytes por operação de
 * cifra, ao lado de um AES — irrelevante, e pago uma vez por senha.
 *
 * ## Por que a chave continua no fonte — e isto **não** é descuido
 *
 * **Tirá-la daqui não desvaza nada.** Ela está no histórico do Git desde
 * sempre; quem tem leitura neste repositório já a tem, e vai continuar tendo
 * depois de qualquer refatoração — commit é imutável. Mover para `.env` ou
 * para um secret manager mudaria a aparência do fonte e nada mais.
 *
 * **A remediação real seria rotacionar, e ela é inviável hoje:**
 *
 * - a chave decifra as `MLTRANSACAO.PSW` / `MLCREDENCIAL.PSW` **já gravadas**;
 *   rotacionar sem recifrar a base torna toda senha existente ilegível;
 * - a chave é do **Delphi**, sistema que vive fora deste repositório, e os
 *   tablets provavelmente a carregam — a troca não é unilateral;
 * - o legado **está sendo aposentado**: terminada a migração o armário deixa
 *   de falar com o Delphi e o raio de exposição encolhe sozinho até zero.
 *
 * **Decisão do dono do produto, 2026-08-10: deduplicar e documentar.** Não
 * mover para env/secret, não rotacionar. Esta é a documentação.
 */

/**
 * A `CHAVE_BOX` do Delphi, em 32 bytes (AES-256).
 *
 * **O valor é sempre o mesmo; o objeto, nunca.** Cada chamada devolve um
 * `Buffer` recém-construído, exclusivo do chamador. Duas chamadas satisfazem
 * `a.equals(b) === true` e `a !== b` — é essa a garantia, e é o que
 * `src/test/unit/chave-box.spec.ts` asserta, ao lado do SHA-256 do valor.
 *
 * @returns cópia nova da chave, para uso imediato em
 *          `createCipheriv`/`createDecipheriv`. Não guarde o retorno.
 */
export function chaveBoxDelphi(): Buffer {
    return Buffer.from([
        0xFF, 0xFA, 0x00, 0xEB, 0xCC, 0xEA, 0x01, 0x05, 0xFA, 0xEC, 0xBB, 0xCC,
        0xAC, 0xFA, 0x08, 0xFB, 0xFA, 0xCA, 0xEC, 0xCE, 0xBB, 0xEE, 0xFF, 0x9B,
        0x8F, 0x7A, 0x6E, 0xF7, 0xC8, 0xFF, 0xFF, 0xFF
    ]);
}
