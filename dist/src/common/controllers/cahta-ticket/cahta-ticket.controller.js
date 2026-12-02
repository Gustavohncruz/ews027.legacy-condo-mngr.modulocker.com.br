"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CahtaTicketController = void 0;
const common_1 = require("@nestjs/common");
const QRCode = require("qrcode");
const cahta_ticket_dto_1 = require("../../dto/cahta-ticket/cahta-ticket.dto");
const cahta_ticket_service_1 = require("../../services/cahta-ticket/cahta-ticket.service");
let CahtaTicketController = class CahtaTicketController {
    constructor(cahtaTicketService) {
        this.cahtaTicketService = cahtaTicketService;
    }
    async handleGenerate(data) {
        try {
            return await this.cahtaTicketService.generate(data);
        }
        catch (err) {
            throw new common_1.HttpException(err?.message ?? 'Erro ao processar requisição', err?.status ?? 400);
        }
    }
    async handleDecode(data) {
        try {
            return await this.cahtaTicketService.decode(data);
        }
        catch (err) {
            throw new common_1.HttpException(err?.message ?? 'Erro ao processar requisição', err?.status ?? 400);
        }
    }
    async handleGenerateQrCode(data, res) {
        try {
            const result = await this.cahtaTicketService.generate(data);
            const ticket = result?.ticket;
            if (!ticket) {
                throw new common_1.HttpException('Ticket não gerado', 500);
            }
            const qrImageBuffer = await QRCode.toBuffer(ticket, { type: 'png' });
            res.setHeader('Content-Type', 'image/png');
            res.send(qrImageBuffer);
        }
        catch (err) {
            throw new common_1.HttpException(err?.message ?? 'Erro ao gerar QR Code', err?.status ?? 400);
        }
    }
};
exports.CahtaTicketController = CahtaTicketController;
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cahta_ticket_dto_1.GenerateTicketDto]),
    __metadata("design:returntype", Promise)
], CahtaTicketController.prototype, "handleGenerate", null);
__decorate([
    (0, common_1.Post)('decode'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cahta_ticket_dto_1.DecodeTicketDto]),
    __metadata("design:returntype", Promise)
], CahtaTicketController.prototype, "handleDecode", null);
__decorate([
    (0, common_1.Post)('generate/qrcode'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cahta_ticket_dto_1.GenerateTicketDto, Object]),
    __metadata("design:returntype", Promise)
], CahtaTicketController.prototype, "handleGenerateQrCode", null);
exports.CahtaTicketController = CahtaTicketController = __decorate([
    (0, common_1.Controller)({
        path: 'cahta-ticket',
        version: '1'
    }),
    __metadata("design:paramtypes", [cahta_ticket_service_1.CahtaTicketService])
], CahtaTicketController);
//# sourceMappingURL=cahta-ticket.controller.js.map