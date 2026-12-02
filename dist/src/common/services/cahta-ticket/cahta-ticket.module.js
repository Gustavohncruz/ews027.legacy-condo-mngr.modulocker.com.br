"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CahtaTicketServiceMod = void 0;
const common_1 = require("@nestjs/common");
const cahta_ticket_service_1 = require("./cahta-ticket.service");
let CahtaTicketServiceMod = class CahtaTicketServiceMod {
};
exports.CahtaTicketServiceMod = CahtaTicketServiceMod;
exports.CahtaTicketServiceMod = CahtaTicketServiceMod = __decorate([
    (0, common_1.Module)({
        imports: [],
        providers: [
            cahta_ticket_service_1.CahtaTicketService,
        ],
        exports: [
            cahta_ticket_service_1.CahtaTicketService
        ]
    })
], CahtaTicketServiceMod);
//# sourceMappingURL=cahta-ticket.module.js.map