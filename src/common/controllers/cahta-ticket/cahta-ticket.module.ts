import { Module } from "@nestjs/common";
import { CahtaTicketController } from "./cahta-ticket.controller";
import { DelphiCahtaTicketController } from "./delphi-cahta-ticket.controller";
import { CahtaTicketServiceMod } from "src/common/services/cahta-ticket/cahta-ticket.module";
import { DelphiServiceTokenGuard } from "src/common/guards/delphi-service-token.guard";

@Module({
    imports:[
        CahtaTicketServiceMod,
    ],
    controllers:[
        CahtaTicketController,
        DelphiCahtaTicketController,
    ],
    providers:[
        DelphiServiceTokenGuard,
    ]
})
export class CahtaTicketCtrlModule {}