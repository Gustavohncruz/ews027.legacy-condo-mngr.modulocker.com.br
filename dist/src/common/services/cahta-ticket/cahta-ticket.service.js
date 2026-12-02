"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var CahtaTicketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CahtaTicketService = void 0;
const common_1 = require("@nestjs/common");
const magicword_1 = require("./common/magicword");
const dynamicAes_1 = require("./common/dynamicAes");
const crc8_1 = require("./common/crc8");
const encryption_1 = require("./common/encryption");
const crypto = require("crypto");
const CBSP_TYPE = 0x02;
const CBMP_ID = 0x06;
const CBSP_HEADER_SIZE = 11;
const CBMP_IV = Buffer.from('0'.repeat(16), 'ascii');
const CBMP_PAD_BYTE = 0x00;
const CBSP_PAD_BYTE = 0x09;
const DEFAULT_PWD_HASH = '8d969eef6ecad3c29a3a629280e686cf';
let CahtaTicketService = CahtaTicketService_1 = class CahtaTicketService {
    constructor() {
        this.logger = new common_1.Logger(CahtaTicketService_1.name);
    }
    async generate(data) {
        const { cbmp, cbmpKey } = this.buildCbmp(data);
        const cbmpEncrypted = encryption_1.AesEncryptionUtil.encrypt(encryption_1.AESMode.CBC, encryption_1.AesEncryptionUtil.padToBlockSize(cbmp, 16, CBMP_PAD_BYTE), cbmpKey, CBMP_IV);
        const timestamp = Math.floor(Date.now() / 1000);
        const timeBytes = Buffer.alloc(4);
        timeBytes.writeUInt32LE(timestamp);
        const tz = (data.timeZone + 24) * 4;
        const ack = Buffer.alloc(2);
        ack.writeUInt16LE(data.ack);
        const seq = Buffer.alloc(2);
        seq.writeUInt16LE(data.seq);
        const cbmpId = Buffer.from([CBMP_ID]);
        const cbspType = Buffer.from([CBSP_TYPE]);
        const cbmpSize = Buffer.alloc(2);
        cbmpSize.writeUInt16LE(cbmp.length);
        const cbspPayload = Buffer.concat([
            cbspType,
            timeBytes,
            Buffer.from([tz]),
            ack,
            seq,
            cbmpId,
            cbmpSize,
            cbmpEncrypted
        ]);
        const connId = Buffer.from(data.connID.replace(/:/g, ''), 'hex');
        const cryptoShared = (0, dynamicAes_1.dynamicAes_make_crypto_shared)(connId);
        const ivSeed = crypto.randomBytes(1)[0];
        const iv = (0, dynamicAes_1.dynamicAes_make_iv)(connId, ivSeed);
        const cbspEncrypted = encryption_1.AesEncryptionUtil.encrypt(encryption_1.AESMode.CBC, encryption_1.AesEncryptionUtil.padToBlockSize(cbspPayload, 16, CBSP_PAD_BYTE), cryptoShared, iv);
        const crc = (0, crc8_1.calcCRC8)(cbspEncrypted);
        const cbspSize = Buffer.alloc(2);
        cbspSize.writeUInt16LE(cbspEncrypted.length);
        const finalPacket = Buffer.concat([
            cbspSize,
            cbspEncrypted,
            Buffer.from([ivSeed]),
            Buffer.from([crc])
        ]);
        return { ticket: finalPacket.toString('base64') };
    }
    async decode(data) {
        const raw = Buffer.from(data.ticket, 'base64');
        const size = raw.readUInt16LE(0);
        const payload = raw.subarray(2, 2 + size);
        const ivSeed = raw[2 + size];
        const crc = raw[2 + size + 1];
        if ((0, crc8_1.calcCRC8)(payload) !== crc) {
            throw new Error('Invalid CRC');
        }
        const connId = Buffer.from(data.connID.replace(/:/g, ''), 'hex');
        const cryptoShared = (0, dynamicAes_1.dynamicAes_make_crypto_shared)(connId);
        const iv = (0, dynamicAes_1.dynamicAes_make_iv)(connId, ivSeed);
        const decrypted = encryption_1.AesEncryptionUtil.decrypt(encryption_1.AESMode.CBC, payload, cryptoShared, iv);
        const cbmpSize = decrypted.readUInt16LE(CBSP_HEADER_SIZE);
        const cbmp = decrypted.subarray(CBSP_HEADER_SIZE + 2, CBSP_HEADER_SIZE + 2 + Math.ceil(cbmpSize / 16) * 16);
        const cbmpDecrypted = encryption_1.AesEncryptionUtil.decrypt(encryption_1.AESMode.CBC, cbmp, Buffer.from(data.deviceSeed, 'hex'), CBMP_IV).subarray(0, cbmpSize);
        return this.extractDtoFromCbmp(cbmpDecrypted);
    }
    buildCbmp(data) {
        const rand = crypto.randomBytes(2);
        const ticketUid = Buffer.from(data.ticketUid, 'hex');
        const deviceId = Buffer.from(data.deviceId, 'hex');
        const userUid = Buffer.from(data.userUid, 'hex');
        const pwdHash = Buffer.from(data.pwdHash || DEFAULT_PWD_HASH, 'hex');
        const secretMask = Buffer.from(data.secretMask, 'hex');
        const appSeed = Buffer.from(data.appSeed, 'hex');
        const magicWord = (0, magicword_1.magic_word_generate)(rand, deviceId, userUid, pwdHash);
        const startTime = this.timestampFromIso(data.datetimeStart);
        const endTime = this.timestampFromIso(data.datetimeEnd);
        const dailyRestrictions = data.dailyRestriction.map(r => Buffer.concat([
            this.timeToByte(r.timeStart),
            this.endTimeToByte(r.timeEnd)
        ]));
        const sessionTime = Buffer.alloc(2);
        sessionTime.writeUInt16LE(data.sessionTime);
        const phoneUid = Buffer.from(data.phoneUid, 'hex');
        const doItAddress = Buffer.from(data.doItAddress, 'hex');
        const doItType = Buffer.from(data.doItType, 'hex');
        let doItContent = Buffer.from(data.doItContent, 'hex');
        if (doItContent.toString('hex') !== data.doItContent.toLowerCase()) {
            doItContent = Buffer.from(data.doItContent, 'utf8');
        }
        const doItLength = Buffer.alloc(2);
        doItLength.writeUInt16LE(doItContent.length + 2);
        const doItField = Buffer.concat([doItLength, doItAddress, doItType, doItContent]);
        let payload = Buffer.concat([
            rand,
            ticketUid,
            deviceId,
            userUid,
            magicWord,
            secretMask,
            appSeed,
            Buffer.from([data.accessCount]),
            Buffer.from([data.passwordTimeout]),
            Buffer.from([data.passwordTryCount]),
            startTime,
            endTime,
            ...dailyRestrictions,
            sessionTime,
            phoneUid,
            doItField
        ]);
        const crc = (0, crc8_1.calcCRC8)(payload);
        return {
            cbmp: Buffer.concat([Buffer.from([crc]), payload]),
            cbmpKey: Buffer.from(data.deviceSeed, 'hex'),
        };
    }
    extractDtoFromCbmp(cbmp) {
        const d = {};
        let i = 0;
        i += 1;
        i += 2;
        d.ticketUid = cbmp.subarray(i, i + 6).toString('hex');
        i += 6;
        d.deviceId = cbmp.subarray(i, i + 5).toString('hex');
        i += 5;
        d.userUid = cbmp.subarray(i, i + 5).toString('hex');
        i += 5;
        i += 10;
        d.secretMask = cbmp.subarray(i, i + 2).toString('hex');
        i += 2;
        d.appSeed = cbmp.subarray(i, i + 16).toString('hex');
        i += 16;
        d.accessCount = cbmp[i++];
        d.passwordTimeout = cbmp[i++];
        d.passwordTryCount = cbmp[i++];
        d.datetimeStart = this.hexToIso(cbmp.subarray(i, i + 4));
        i += 4;
        d.datetimeEnd = this.hexToIso(cbmp.subarray(i, i + 4));
        i += 4;
        d.dailyRestriction = [];
        for (let j = 0; j < 7; j++) {
            const start = cbmp[i++];
            const end = cbmp[i++];
            d.dailyRestriction.push({
                dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][j],
                timeStart: this.byteToTime(start),
                timeEnd: this.byteToTime(end)
            });
        }
        d.sessionTime = cbmp.readUInt16LE(i);
        i += 2;
        d.phoneUid = cbmp.subarray(i, i + 6).toString('hex');
        i += 6;
        const len = cbmp.readUInt16LE(i);
        i += 2;
        d.doItAddress = cbmp.subarray(i, i + 1).toString('hex');
        i += 1;
        d.doItType = cbmp.subarray(i, i + 1).toString('hex');
        i += 1;
        const rawContent = cbmp.subarray(i, i + len - 2);
        try {
            d.doItContent = rawContent.toString('utf8');
            JSON.parse(d.doItContent);
        }
        catch {
            d.doItContent = rawContent.toString('hex');
        }
        return d;
    }
    timestampFromIso(iso) {
        const date = new Date(iso);
        const ts = Math.floor(date.getTime() / 1000);
        const buf = Buffer.alloc(4);
        buf.writeUInt32LE(ts);
        return buf;
    }
    hexToIso(buf) {
        const ts = buf.readUInt32LE();
        return new Date(ts * 1000).toISOString();
    }
    byteToTime(b) {
        const h = Math.floor(b / 10).toString().padStart(2, '0');
        const m = (b % 10 * 10).toString().padStart(2, '0');
        return `${h}:${m}`;
    }
    timeToByte(time) {
        const [h, m] = time.split(':').map(Number);
        return Buffer.from([h * 10 + Math.floor(m / 10)]);
    }
    endTimeToByte(time) {
        const [h, m] = time.split(':').map(Number);
        const fim = Math.min(24 * 60, Math.ceil((h * 60 + m) / 10) * 10);
        return Buffer.from([Math.floor(fim / 60) * 10 + (fim % 60) / 10]);
    }
    encryptAesCbc(data, iv, key) {
        const cipher = crypto.createCipheriv(`aes-${key.length * 8}-cbc`, key, iv);
        cipher.setAutoPadding(true);
        return Buffer.concat([cipher.update(data), cipher.final()]);
    }
    decryptAesCbc(data, iv, key) {
        const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv);
        decipher.setAutoPadding(false);
        const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
        return this.stripManualPadding(decrypted);
    }
    stripManualPadding(buf) {
        let end = buf.length;
        while (end > 0 && buf[end - 1] === 0x09) {
            end--;
        }
        return buf.slice(0, end);
    }
};
exports.CahtaTicketService = CahtaTicketService;
exports.CahtaTicketService = CahtaTicketService = CahtaTicketService_1 = __decorate([
    (0, common_1.Injectable)()
], CahtaTicketService);
//# sourceMappingURL=cahta-ticket.service.js.map