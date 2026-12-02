"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamicAes_make_crypto_shared = dynamicAes_make_crypto_shared;
exports.dynamicAes_make_iv = dynamicAes_make_iv;
function dynamicAes_make_crypto_shared(mac) {
    const out = Buffer.alloc(16);
    mac.copy(out, 0, 0, 6);
    for (let i = 6; i < 16; i++) {
        if (i % 2 === 0) {
            out[i] = (out[i - 1] + out[i - 2] * i) & 0xFF;
        }
        else {
            out[i] = ((out[i - 1] ? 0 : 1) ^ out[i - 2]) & 0xFF;
        }
    }
    for (let i = 15; i >= 0; i--) {
        if (i % 2 === 0) {
            out[i] = (out[i] + out[(i + 1) % 16] * i) & 0xFF;
        }
        else {
            out[i] = (out[i] - out[(i + 1) % 16] * i) & 0xFF;
        }
    }
    return out;
}
function dynamicAes_make_iv(mac, key) {
    const iv = Buffer.alloc(16);
    for (let i = 0; i < 16; i++) {
        iv[i] = mac[i % 6];
    }
    for (let i = 0; i < key; i++) {
        iv[i % 16] = ((iv[i % 16] + iv[(i + 1) % 16]) * (i + 1)) & 0xFF;
    }
    return iv;
}
//# sourceMappingURL=dynamicAes.js.map