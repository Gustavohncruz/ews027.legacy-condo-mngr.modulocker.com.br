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
exports.DelphiCahtaTicketController = void 0;
const common_1 = require("@nestjs/common");
const admin_ticket_constants_1 = require("../../constants/admin-ticket.constants");
const delphi_cahta_ticket_dto_1 = require("../../dto/cahta-ticket/delphi-cahta-ticket.dto");
const delphi_service_token_guard_1 = require("../../guards/delphi-service-token.guard");
const cahta_ticket_service_1 = require("../../services/cahta-ticket/cahta-ticket.service");
let DelphiCahtaTicketController = class DelphiCahtaTicketController {
    constructor(cahtaTicketService) {
        this.cahtaTicketService = cahtaTicketService;
    }
    async generate(data) {
        try {
            return await this.cahtaTicketService.generate({ ...data, connID: admin_ticket_constants_1.CAHTA_QRCODE_CONN_ID });
        }
        catch (err) {
            throw new common_1.HttpException(err?.message ?? 'Erro ao gerar o ticket', err?.status ?? 400);
        }
    }
};
exports.DelphiCahtaTicketController = DelphiCahtaTicketController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [delphi_cahta_ticket_dto_1.DelphiGenerateTicketDto]),
    __metadata("design:returntype", Promise)
], DelphiCahtaTicketController.prototype, "generate", null);
exports.DelphiCahtaTicketController = DelphiCahtaTicketController = __decorate([
    (0, common_1.UseGuards)(delphi_service_token_guard_1.DelphiServiceTokenGuard),
    (0, common_1.Controller)({
        path: 'delphi/cahta-ticket',
        version: '1',
    }),
    __metadata("design:paramtypes", [cahta_ticket_service_1.CahtaTicketService])
], DelphiCahtaTicketController);
//# sourceMappingURL=delphi-cahta-ticket.controller.js.map