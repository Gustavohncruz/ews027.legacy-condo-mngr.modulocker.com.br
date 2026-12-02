import { ISyncableProvider } from "src/components/ec020.syncable.modulocker.com.br/provider/syncable-provider.interface";
import { ISyncableResult } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable.interface";
import { SyncableModel } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable.entity";
import { SyncableLegacyModel } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity";
import { BusPlatformNotificationService } from "src/components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.service";
import { ModulockerSyncWatchService } from "./modulocker-sync-watch.service";
export declare class ModulockerSyncWatchProvider implements ISyncableProvider {
    private readonly watches;
    private readonly notifications;
    private static readonly FAST_ATTEMPTS;
    private readonly logger;
    constructor(watches: ModulockerSyncWatchService, notifications: BusPlatformNotificationService);
    execute(entity: SyncableLegacyModel): Promise<ISyncableResult>;
    onExhausted(entity: SyncableModel): Promise<void>;
    private conclude;
}
