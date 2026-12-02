import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
import {
    SYNCABLE_PROVIDER_METADATA,
    SyncableProviderOptions,
} from '../decorator/syncable-provider.decorator';
import { SyncableDispatcher } from './syncable-dispatcher.provider';
import { ISyncableProvider } from './syncable-provider.interface';

@Injectable()
export class SyncableDiscoveryService implements OnModuleInit {
    private readonly logger = new Logger(SyncableDiscoveryService.name);

    constructor(
        private readonly discoveryService: DiscoveryService,
        private readonly reflector: Reflector,
    ) { }

    onModuleInit() {
        this.discoverProviders();
    }

    private discoverProviders() {
        const providers = this.discoveryService.getProviders();

        for (const wrapper of providers) {
            const { instance, metatype } = wrapper;

            if (!instance || !metatype) {
                continue;
            }

            const metadata = this.reflector.get<SyncableProviderOptions>(
                SYNCABLE_PROVIDER_METADATA,
                metatype,
            );

            if (metadata) {
                const provider = instance as ISyncableProvider;

                if (typeof provider.execute === 'function') {
                    SyncableDispatcher.enroll(metadata.name, provider, metadata);
                    this.logger.log(`Syncable provider registrado: ${metadata.name} (maxConcurrency: ${metadata.maxConcurrency ?? 'ilimitado'}, nextTouchMinutes: ${metadata.nextTouchMinutes ?? 'padrão'})`);
                } else {
                    this.logger.warn(
                        `Provider ${metatype.name} tem @SyncableProvider mas não implementa ISyncableProvider.execute()`,
                    );
                }
            }
        }
    }
}
