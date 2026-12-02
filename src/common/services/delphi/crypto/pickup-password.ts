import { createCipheriv, createDecipheriv } from "crypto";
import { chaveBoxDelphi } from "./chave-box";

/**
 * A senha de retirada, traduzida como o Delphi traduz.
 *
 * Sao seis digitos que o morador digita no teclado do locker, e eles nunca
 * viajam em claro. Dois segredos diferentes cifram a mesma senha:
 *
 * - a **ChaveBox**, fixa, e o que o banco e o hardware do locker conhecem, e e
 *   com ela que a senha fica guardada em `MLTRANSACAO.PSW`;
 * - o **GUID do morador**, que e o segredo do aparelho dele, e e com ele que a
 *   senha sai na resposta — o app a abre em `AppSecurity.getPassword`.
 *
 * O `TOpenTransaction.getTransaction` (`Model/Model.Transaction.pas`) faz os
 * dois passos **na propria leitura**, com o `U.GUID` que o `SQL_TRANSACTION` ja
 * traz:
 *
 * ```pascal
 * LbRijndael.SetKey(CHAVEBOX);
 * PASSW := LbRijndael.DecryptString(PASSW);
 * LbRijndael.SetKey(key);
 * cryptPSW := LbRijndael.EncryptString(PASSW);
 * ```
 *
 * E aqui pelo mesmo motivo que la: quem tem a ChaveBox e quem le a transacao.
 * Antes disto a traducao morava no ews044, que precisava receber a ChaveBox por
 * configuracao — e, sem ela, devolvia senha vazia sem que nada quebrasse.
 *
 * AES-256 em ECB, sem IV e sem preenchimento automatico, porque e o que esta do
 * outro lado: nao e escolha nossa e nao da para mudar sem quebrar app e locker
 * ao mesmo tempo.
 */

/** O bloco do AES. A senha e completada com zeros ate ele. */
const TAMANHO_DO_BLOCO = 16;

/** O GUID utilizavel: 32 bytes em hexadecimal. */
const GUID_HEXADECIMAL = /^[0-9a-fA-F]{64}$/;

/**
 * So GUID em hexadecimal serve de chave.
 *
 * O `UnBlockUser` do Delphi grava GUID canonico, com hifens, e nesse formato o
 * `hex.decode` do app lanca excecao — a senha ficaria indecifravel no aparelho.
 * Melhor devolver vazio, que o app trata, do que entregar algo cifrado com uma
 * chave que ele nao consegue montar.
 */
function chaveDoAparelho(guid?: string): Buffer | undefined {
    const limpo = guid?.trim() ?? "";

    if (!limpo || !GUID_HEXADECIMAL.test(limpo)) return undefined;

    return Buffer.from(limpo, "hex");
}

function decifrar(payload: string, chave: Buffer): Buffer {
    const decipher = createDecipheriv("aes-256-ecb", chave, null);
    decipher.setAutoPadding(false);

    return Buffer.concat([
        decipher.update(Buffer.from(payload, "base64")),
        decipher.final(),
    ]);
}

function cifrar(payload: Buffer, chave: Buffer): string {
    const cipher = createCipheriv("aes-256-ecb", chave, null);
    cipher.setAutoPadding(false);

    return Buffer.concat([cipher.update(payload), cipher.final()]).toString("base64");
}

/**
 * Traduz a senha guardada para a forma que o aparelho do morador abre.
 *
 * Devolve string vazia quando nao da para traduzir — sem senha guardada, sem
 * GUID, ou GUID fora do formato. E o mesmo que o Delphi faz (`cryptPSW := ''`),
 * e o app trata: a tela de retirada apenas nao mostra a senha.
 */
export function senhaParaOAparelho(senhaGuardada?: string, guid?: string): string {
    if (!senhaGuardada) return "";

    const chave = chaveDoAparelho(guid);

    if (!chave) return "";

    try {
        return cifrar(decifrar(senhaGuardada, chaveBoxDelphi()), chave);
    } catch {
        /**
         * Senha ilegivel para a ChaveBox e dado velho, e nao motivo para
         * derrubar a lista inteira do morador: a encomenda aparece sem senha.
         */
        return "";
    }
}

/**
 * Cifra uma senha em claro com a ChaveBox, como o banco a guarda.
 *
 * Existe para teste: e o ponto de partida que permite exercitar a traducao sem
 * depender de dado gravado pelo locker.
 */
export function senhaComoOBancoGuarda(senha: string): string {
    const bloco = Buffer.alloc(TAMANHO_DO_BLOCO);
    bloco.write(senha, "utf8");

    return cifrar(bloco, chaveBoxDelphi());
}
