import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SyncableConfig {
    constructor(private readonly configService: ConfigService) { }

    get queueName(): string {
        return `${this.configService.get<string>('DATABASE_DB')}-syncable-runner-queue`;
    }

    get maxAttempts(): number {
        return this.configService.get<number>('SYNCABLE_MAX_ATTEMPTS') || 100;
    }

    get nextTouchMinutes(): number {
        return this.configService.get<number>('SYNCABLE_NEXT_TOUCH_MINUTES') || 2;
    }

    get mutexName(): string {
        return `${this.configService.get<string>('DATABASE_DB')}-syncable-mutex`;
    }

    get tickInterval(): number {
        return this.configService.get<number>('MANAGER_SYNCH_INTERVAL') || 5000;
    }

    get jobInitialDelay(): number {
        return this.configService.get<number>('SYNCABLE_JOB_INITIAL_DELAY') || 100;
    }

    get tableName(): string {
        return 'tbl_900_syncable_entities';
    }

    get nullUuid(): string {
        return '00000000-0000-4000-8000-000000000000';
    }

    get redisHost(): string {
        return this.configService.get<string>('REDIS_HOST') || 'localhost';
    }

    get redisPort(): number {
        return this.configService.get<number>('REDIS_PORT') || 6379;
    }

    get redisPassword(): string | undefined {
        return this.configService.get<string>('REDIS_PASSWORD');
    }

    get redisDb(): number {
        return this.configService.get<number>('REDIS_DB') || 0;
    }
}
