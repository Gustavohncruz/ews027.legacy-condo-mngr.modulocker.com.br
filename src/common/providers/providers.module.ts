import { Module } from "@nestjs/common";
import { MemStorageModule } from "./memStorage/memory-storage.module";
import { BrokerModule } from "./broker/broker.module";
import { GoLevelUpMessageBusModule } from "./message-bus/message-bus.module";
import { DatabaseModule } from "./database/database.module";
import { RedisLockModule } from "./redis-lock/redis-lock.module";

@Module({
    imports:[
        MemStorageModule,
        //BrokerModule,
        GoLevelUpMessageBusModule,
        DatabaseModule,
        RedisLockModule
    ]
})
export class ProvidersModule {}