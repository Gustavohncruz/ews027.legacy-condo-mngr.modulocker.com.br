import { SyncableDispatcher } from './provider/syncable-dispatcher.provider';
import { SyncableDiscoveryService } from './provider/syncable-discovery.service';
import { ISyncableProvider } from './provider/syncable-provider.interface';
export declare class SyncableServiceModule {
    private readonly dispatcher;
    private readonly discovery;
    constructor(dispatcher: SyncableDispatcher, discovery: SyncableDiscoveryService);
    static enroll(name: string, provider: ISyncableProvider): void;
}
