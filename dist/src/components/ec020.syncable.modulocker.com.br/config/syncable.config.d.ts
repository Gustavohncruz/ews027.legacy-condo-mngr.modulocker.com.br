import { ConfigService } from '@nestjs/config';
export declare class SyncableConfig {
    private readonly configService;
    constructor(configService: ConfigService);
    get queueName(): string;
    get maxAttempts(): number;
    get nextTouchMinutes(): number;
    get mutexName(): string;
    get tickInterval(): number;
    get jobInitialDelay(): number;
    get tableName(): string;
    get nullUuid(): string;
    get redisHost(): string;
    get redisPort(): number;
    get redisPassword(): string | undefined;
    get redisDb(): number;
}
