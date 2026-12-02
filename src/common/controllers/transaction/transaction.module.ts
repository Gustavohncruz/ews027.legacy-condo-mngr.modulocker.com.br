import { Module } from "@nestjs/common";
import { TransactionServiceModule } from "src/common/services/delphi/transaction/transaction.module";
import { TransactionController } from "./transaction.controller";
import { BusDelphiTransactionService } from "src/components/ec016.message.bus.modulocker.com.br/ews027/transaction/transaction.service";
import { MessageBusModule } from "src/components/ec016.message.bus.modulocker.com.br/message-bus.module";

@Module({
    imports:[
        TransactionServiceModule,
        MessageBusModule
    ],
    controllers:[
        TransactionController
    ]
})
export class TransactionControllerModule {}