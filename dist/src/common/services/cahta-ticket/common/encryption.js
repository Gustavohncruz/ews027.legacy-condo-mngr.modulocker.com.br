"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AesEncryptionUtil = exports.AESMode = void 0;
const crypto = require("crypto");
var AESMode;
(function (AESMode) {
    AESMode["CBC"] = "cbc";
    AESMode["ECB"] = "ecb";
})(AESMode || (exports.AESMode = AESMode = {}));
class AesEncryptionUtil {
    static encrypt(mode, input, key, iv) {
        if (mode === AESMode.CBC) {
            if (!iv)
                throw new Error('IV is required for CBC mode');
            const cipher = crypto.createCipheriv(`aes-${key.length * 8}-cbc`, key, iv);
            cipher.setAutoPadding(false);
            return Buffer.concat([cipher.update(input), cipher.final()]);
        }
        else if (mode === AESMode.ECB) {
            const cipher = crypto.createCipheriv(`aes-${key.length * 8}-ecb`, key, null);
            cipher.setAutoPadding(false);
            return Buffer.concat([cipher.update(input), cipher.final()]);
        }
        else {
            throw new Error('Unsupported AES mode');
        }
    }
    static decrypt(mode, input, key, iv) {
        if (mode === AESMode.CBC) {
            if (!iv)
                throw new Error('IV is required for CBC mode');
            const decipher = crypto.createDecipheriv(`aes-${key.length * 8}-cbc`, key, iv);
            decipher.setAutoPadding(false);
            return Buffer.concat([decipher.update(input), decipher.final()]);
        }
        else if (mode === AESMode.ECB) {
            const decipher = crypto.createDecipheriv(`aes-${key.length * 8}-ecb`, key, null);
            decipher.setAutoPadding(false);
            return Buffer.concat([decipher.update(input), decipher.final()]);
        }
        else {
            throw new Error('Unsupported AES mode');
        }
    }
    static padToBlockSize(buf, blockSize = 16, padByte = 0x09) {
        const resto = buf.length % blockSize;
        if (resto === 0)
            return buf;
        return Buffer.concat([buf, Buffer.alloc(blockSize - resto, padByte)]);
    }
    static stripPadding(buf, padByte = 0x09) {
        let end = buf.length;
        while (end > 0 && buf[end - 1] === padByte) {
            end--;
        }
        return buf.slice(0, end);
    }
}
exports.AesEncryptionUtil = AesEncryptionUtil;
//# sourceMappingURL=encryption.js.map