"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AppBffQrCodeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppBffQrCodeService = exports.QrCodeNotMineError = void 0;
const common_1 = require("@nestjs/common");
const crypto = require("crypto");
const chave_box_1 = require("../crypto/chave-box");
class QrCodeNotMineError extends Error {
}
exports.QrCodeNotMineError = QrCodeNotMineError;
let AppBffQrCodeService = AppBffQrCodeService_1 = class AppBffQrCodeService {
    constructor() {
        this.logger = new common_1.Logger(AppBffQrCodeService_1.name);
    }
    resolve(ticket) {
        if (!ticket)
            throw new QrCodeNotMineError('QRCode vazio');
        if (ticket.includes(AppBffQrCodeService_1.FOREIGN_MARK))
            throw new QrCodeNotMineError('QRCode de outro sistema');
        const idMcm = this.readIdMcm(ticket);
        if (!idMcm)
            throw new QrCodeNotMineError('QRCode nao decifra com a ChaveBox');
        return { idMcm };
    }
    readIdMcm(ticket) {
        try {
            const payload = Buffer.from(ticket, 'base64');
            if (payload.length <= AppBffQrCodeService_1.IV_LENGTH)
                return 0;
            const iv = payload.subarray(0, AppBffQrCodeService_1.IV_LENGTH);
            const encrypted = payload.subarray(AppBffQrCodeService_1.IV_LENGTH);
            const decipher = crypto.createDecipheriv('aes-256-cbc', (0, chave_box_1.chaveBoxDelphi)(), iv);
            decipher.setAutoPadding(false);
            const plain = Buffer.concat([decipher.update(encrypted), decipher.final()]);
            for (const encoding of ['utf16le', 'latin1']) {
                const text = plain.toString(encoding).replace(/\0+$/, '');
                const idMcm = Number(text.split(',')[0]);
                if (Number.isInteger(idMcm) && idMcm > 0)
                    return idMcm;
            }
            return 0;
        }
        catch (error) {
            this.logger.debug(`QRCode ilegivel para a ChaveBox -> ${error?.message}`);
            return 0;
        }
    }
};
exports.AppBffQrCodeService = AppBffQrCodeService;
AppBffQrCodeService.IV_LENGTH = 16;
AppBffQrCodeService.FOREIGN_MARK = 'modulocker.com';
exports.AppBffQrCodeService = AppBffQrCodeService = AppBffQrCodeService_1 = __decorate([
    (0, common_1.Injectable)()
], AppBffQrCodeService);
//# sourceMappingURL=app-bff-qrcode.service.js.map