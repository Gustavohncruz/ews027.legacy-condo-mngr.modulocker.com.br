"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyCryptoHelper = void 0;
const crypto = require("node:crypto");
class LegacyCryptoHelper {
    static decryptRijndael(encryptedText, key) {
        if (!encryptedText)
            return '';
        try {
            const decipher = crypto.createDecipheriv('aes-256-ecb', key, null);
            decipher.setAutoPadding(false);
            let decrypted = decipher.update(encryptedText, 'base64', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted.replace(/[\x00-\x1F]+$/, '').trim();
        }
        catch (e) {
            console.error('Erro ao descriptografar:', e);
            return '';
        }
    }
    static encryptRijndael(text, key) {
        if (!text)
            return '';
        try {
            const cipher = crypto.createCipheriv('aes-256-ecb', key, null);
            cipher.setAutoPadding(true);
            let encrypted = cipher.update(text, 'utf8', 'base64');
            encrypted += cipher.final('base64');
            return encrypted;
        }
        catch {
            return '';
        }
    }
    static createKeyFromGuid(guid) {
        const key = Buffer.alloc(32, 0);
        if (!guid || guid.trim().length === 0)
            return key;
        const cleanGuid = guid.trim();
        let byteIdx = 0;
        for (let i = 0; i < cleanGuid.length - 1; i += 2) {
            if (byteIdx < 32) {
                key[byteIdx++] = parseInt(cleanGuid.substring(i, i + 2), 16) || 0;
            }
        }
        return key;
    }
    static generateMD5Hex(text) {
        return crypto.createHash('md5').update(text).digest('hex').toUpperCase();
    }
}
exports.LegacyCryptoHelper = LegacyCryptoHelper;
//# sourceMappingURL=legacy-crypto.helper.js.map