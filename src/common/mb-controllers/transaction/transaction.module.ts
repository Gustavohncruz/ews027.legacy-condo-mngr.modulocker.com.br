import { Module } from "@nestjs/common";
import { TransactionServiceModule } from "src/common/services/delphi/transaction/transaction.module";
import { BusTransactionController } from "./transaction.controller";

@Module({
    imports:[
        TransactionServiceModule,
    ],
    controllers:[
        BusTransactionController
    ]
})
export class BusTransactionControllerModule {}