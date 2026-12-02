import { createDecipheriv, randomBytes } from "crypto";
import { senhaComoOBancoGuarda, senhaParaOAparelho } from "./pickup-password";

/**
 * A traducao da senha de retirada, conferida pelos dois lados.
 *
 * O teste faz o papel do app: decifra o que sai daqui com a chave do aparelho e
 * exige os seis digitos de volta. E a unica prova que interessa — o formato so
 * esta certo se o aparelho conseguir abrir.
 */
describe("a senha de retirada", () => {

    /** O que o `AppSecurity.getPassword` do app faz. */
    function comoOAparelhoAbre(cifrada: string, guid: string): string {
        const decipher = createDecipheriv("aes-256-ecb", Buffer.from(guid, "hex"), null);
        decipher.setAutoPadding(false);

        const claro = Buffer.concat([
            decipher.update(Buffer.from(cifrada, "base64")),
            decipher.final(),
        ]);

        return claro.toString("utf8").replace(/\0+$/, "");
    }

    const guid = randomBytes(32).toString("hex");

    it("sai do banco e abre no aparelho, com os mesmos seis digitos", () => {
        const guardada = senhaComoOBancoGuarda("314159");

        const paraOAparelho = senhaParaOAparelho(guardada, guid);

        expect(paraOAparelho).not.toBe("");
        expect(comoOAparelhoAbre(paraOAparelho, guid)).toBe("314159");
    });

    it("a senha nao viaja como esta no banco: as duas formas diferem", () => {
        const guardada = senhaComoOBancoGuarda("314159");

        expect(senhaParaOAparelho(guardada, guid)).not.toBe(guardada);
    });

    /**
     * O `UnBlockUser` do Delphi grava GUID canonico, com hifens, e nesse formato
     * o `hex.decode` do app lanca excecao. Vazio o app trata; cifrado com chave
     * que ele nao monta, nao.
     */
    it("GUID fora do hexadecimal de 64 caracteres devolve vazio", () => {
        const guardada = senhaComoOBancoGuarda("314159");

        expect(senhaParaOAparelho(guardada, "8f14e45f-ea8f-4a7e-9d1c-2b0a1b3c4d5e")).toBe("");
        expect(senhaParaOAparelho(guardada, "")).toBe("");
        expect(senhaParaOAparelho(guardada, undefined)).toBe("");
    });

    it("sem senha guardada devolve vazio, e nao erro", () => {
        expect(senhaParaOAparelho("", guid)).toBe("");
        expect(senhaParaOAparelho(undefined, guid)).toBe("");
    });

    /** Dado velho na coluna nao pode derrubar a lista inteira do morador. */
    it("senha ilegivel para a ChaveBox devolve vazio, e nao excecao", () => {
        expect(() => senhaParaOAparelho("nao-e-base64-de-bloco", guid)).not.toThrow();
        expect(senhaParaOAparelho("nao-e-base64-de-bloco", guid)).toBe("");
    });

    it("cada aparelho recebe a senha cifrada com a chave dele", () => {
        const guardada = senhaComoOBancoGuarda("271828");
        const outroGuid = randomBytes(32).toString("hex");

        const paraUm = senhaParaOAparelho(guardada, guid);
        const paraOutro = senhaParaOAparelho(guardada, outroGuid);

        expect(paraUm).not.toBe(paraOutro);
        expect(comoOAparelhoAbre(paraUm, guid)).toBe("271828");
        expect(comoOAparelhoAbre(paraOutro, outroGuid)).toBe("271828");
    });
});
