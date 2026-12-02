"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.senhaParaOAparelho = senhaParaOAparelho;
exports.senhaComoOBancoGuarda = senhaComoOBancoGuarda;
const crypto_1 = require("crypto");
const chave_box_1 = require("./chave-box");
const TAMANHO_DO_BLOCO = 16;
const GUID_HEXADECIMAL = /^[0-9a-fA-F]{64}$/;
function chaveDoAparelho(guid) {
    const limpo = guid?.trim() ?? "";
    if (!limpo || !GUID_HEXADECIMAL.test(limpo))
        return undefined;
    return Buffer.from(limpo, "hex");
}
function decifrar(payload, chave) {
    const decipher = (0, crypto_1.createDecipheriv)("aes-256-ecb", chave, null);
    decipher.setAutoPadding(false);
    return Buffer.concat([
        decipher.update(Buffer.from(payload, "base64")),
        decipher.final(),
    ]);
}
function cifrar(payload, chave) {
    const cipher = (0, crypto_1.createCipheriv)("aes-256-ecb", chave, null);
    cipher.setAutoPadding(false);
    return Buffer.concat([cipher.update(payload), cipher.final()]).toString("base64");
}
function senhaParaOAparelho(senhaGuardada, guid) {
    if (!senhaGuardada)
        return "";
    const chave = chaveDoAparelho(guid);
    if (!chave)
        return "";
    try {
        return cifrar(decifrar(senhaGuardada, (0, chave_box_1.chaveBoxDelphi)()), chave);
    }
    catch {
        return "";
    }
}
function senhaComoOBancoGuarda(senha) {
    const bloco = Buffer.alloc(TAMANHO_DO_BLOCO);
    bloco.write(senha, "utf8");
    return cifrar(bloco, (0, chave_box_1.chaveBoxDelphi)());
}
//# sourceMappingURL=pickup-password.js.map