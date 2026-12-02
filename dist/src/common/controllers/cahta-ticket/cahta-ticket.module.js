"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CahtaTicketCtrlModule = void 0;
const common_1 = require("@nestjs/common");
const cahta_ticket_controller_1 = require("./cahta-ticket.controller");
const delphi_cahta_ticket_controller_1 = require("./delphi-cahta-ticket.controller");
const cahta_ticket_module_1 = require("../../services/cahta-ticket/cahta-ticket.module");
const delphi_service_token_guard_1 = require("../../guards/delphi-service-token.guard");
let CahtaTicketCtrlModule = class CahtaTicketCtrlModule {
};
exports.CahtaTicketCtrlModule = CahtaTicketCtrlModule;
exports.CahtaTicketCtrlModule = CahtaTicketCtrlModule = __decorate([
    (0, common_1.Module)({
        imports: [
            cahta_ticket_module_1.CahtaTicketServiceMod,
        ],
        controllers: [
            cahta_ticket_controller_1.CahtaTicketController,
            delphi_cahta_ticket_controller_1.DelphiCahtaTicketController,
        ],
        providers: [
            delphi_service_token_guard_1.DelphiServiceTokenGuard,
        ]
    })
], CahtaTicketCtrlModule);
//# sourceMappingURL=cahta-ticket.module.js.map