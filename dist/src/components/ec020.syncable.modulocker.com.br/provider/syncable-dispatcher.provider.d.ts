import { ISyncableProvider } from './syncable-provider.interface';
import { SyncableModel } from '../entity/syncable.entity';
import { ISyncableResult } from '../entity/syncable.interface';
import { SyncableProviderOptions } from '../decorator/syncable-provider.decorator';
export declare class SyncableDispatcher {
    private static readonly providers;
    private static readonly providerOptions;
    private static readonly logger;
    static enroll(name: string, provider: ISyncableProvider, options?: SyncableProviderOptions): void;
    static getProviderOptions(name: string): SyncableProviderOptions | undefined;
    private normalizeResult;
    execute(entity: SyncableModel): Promise<ISyncableResult>;
    executeOnExhausted(entity: SyncableModel): Promise<void>;
    static getRegisteredProviders(): string[];
}
