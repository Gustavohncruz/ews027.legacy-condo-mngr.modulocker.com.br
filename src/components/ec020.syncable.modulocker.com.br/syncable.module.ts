import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SYNCABLE_RUNNER_QUEUE } from './syncable';
import { SyncableModel } from './entity/syncable.entity';
import { SyncableAttemptErrorModel } from './entity/syncable-attempt-error.entity';
import { SyncableCron } from './cron/syncable.cron';
import { SyncableLock } from './service/syncable.lock';
import { SyncableQueueService } from './service/syncable.service';
import { SyncableProcessor } from './service/syncable.processor';
import { SyncableHelper } from './helper/syncable.helper';
import { SyncableDispatcher } from './provider/syncable-dispatcher.provider';
import { SyncableDiscoveryService } from './provider/syncable-discovery.service';
import { SyncableConfig } from './config/syncable.config';
import { AdvisoryLockService } from './service/advisory-lock.service';
import { ISyncableProvider } from './provider/syncable-provider.interface';
import { SyncableEntitySubscriber } from './subscriber/syncable-entity.subscriber';
import { SyncableLegacyModel } from './entity/syncable-legacy.entity';
import { SyncableAttemptErrorLegacyModel } from './entity/syncable-attempt-error-legacy.entity';
import { DatabaseConnection } from 'src/common/constants/database-con-names';
import { MemStorageModule } from 'src/common/providers/memStorage/memory-storage.module';

@Global()
@Module({
	imports: [
		DiscoveryModule,
		ConfigModule,
		MemStorageModule,
		BullModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: (configService: ConfigService) => {
				const redisUrl = configService.get<string>('REDIS_URL');

				// Parseia REDIS_URL se existir, senão usa variáveis separadas
				let connection: any;
				if (redisUrl) {
					try {
						const url = new URL(redisUrl);
						connection = {
							host: url.hostname,
							port: parseInt(url.port, 10) || 6379,
							password: url.password || undefined,
							db: parseInt(url.pathname.slice(1), 10) || 0,
						};
					} catch {
						// Fallback para variáveis separadas
						connection = {
							host: configService.get<string>('REDIS_HOST') || 'localhost',
							port: configService.get<number>('REDIS_PORT') || 6379,
							password: configService.get<string>('REDIS_PASSWORD'),
							db: configService.get<number>('REDIS_DB') || 0,
						};
					}
				} else {
					connection = {
						host: configService.get<string>('REDIS_HOST') || 'localhost',
						port: configService.get<number>('REDIS_PORT') || 6379,
						password: configService.get<string>('REDIS_PASSWORD'),
						db: configService.get<number>('REDIS_DB') || 0,
					};
				}

				return {
					connection,
					defaultJobOptions: {
						attempts: 3,
						backoff: {
							type: 'fixed',
							delay: 120000,
						},
						removeOnComplete: 5,
						removeOnFail: 5,
					},
				};
			},
			inject: [ConfigService],
		}),
		TypeOrmModule.forFeature([SyncableLegacyModel, SyncableAttemptErrorLegacyModel], DatabaseConnection.Legacy),
		BullModule.registerQueue({
			name: SYNCABLE_RUNNER_QUEUE,
		}),
	],
	providers: [
		SyncableConfig,
		SyncableDispatcher,
		SyncableDiscoveryService,
		SyncableQueueService,
		SyncableCron,
		SyncableLock,
		SyncableProcessor,
		SyncableHelper,
		AdvisoryLockService,
		SyncableEntitySubscriber,
	],
	exports: [
		SyncableConfig,
		SyncableQueueService,
		SyncableLock,
		SyncableProcessor,
		SyncableHelper,
		AdvisoryLockService,
		SyncableEntitySubscriber,
	],
})
export class SyncableServiceModule {
	constructor(
		private readonly dispatcher: SyncableDispatcher,
		private readonly discovery: SyncableDiscoveryService,
	) { }

	/**
	 * @deprecated Use o decorator @SyncableProvider em vez deste método
	 */
	static enroll(name: string, provider: ISyncableProvider) {
		SyncableDispatcher.enroll(name, provider);
	}
}
