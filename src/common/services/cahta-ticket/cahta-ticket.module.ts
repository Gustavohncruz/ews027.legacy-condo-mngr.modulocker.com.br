import { Module } from "@nestjs/common";
import { CahtaTicketService } from "./cahta-ticket.service";

@Module({
    imports:[

    ],
    providers:[
        CahtaTicketService,
    ],
    exports:[
        CahtaTicketService
    ]
})
export class CahtaTicketServiceMod {}