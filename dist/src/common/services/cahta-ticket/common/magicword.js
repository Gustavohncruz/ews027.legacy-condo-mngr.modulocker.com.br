"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.magic_word_generate = magic_word_generate;
const encryption_1 = require("./encryption");
const crypto = require("crypto");
const AES256_KEY = Buffer.from('724fb10e70e30f67091f785a7a89968b5cf7a4c8c0964f725383250e6a7088ec', 'hex');
const AES256_IV = Buffer.from('30b32198fb9b4e8114b329c1e2f7d00b', 'hex');
function magic_word_generate(rand, deviceUid, userUid, password) {
    const inData = Buffer.alloc(32, 0xFF);
    let offset = 0;
    rand.copy(inData, offset);
    offset += rand.length;
    deviceUid.copy(inData, offset);
    offset += deviceUid.length;
    userUid.copy(inData, offset);
    offset += userUid.length;
    password.copy(inData, offset);
    const encrypted = encryption_1.AesEncryptionUtil.encrypt(encryption_1.AESMode.CBC, inData, AES256_KEY, AES256_IV);
    const hash = crypto.createHash('sha256').update(encrypted).digest();
    return hash.subarray(0, 10);
}
//# sourceMappingURL=magicword.js.map