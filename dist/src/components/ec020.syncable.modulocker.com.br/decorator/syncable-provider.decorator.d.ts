export declare const SYNCABLE_PROVIDER_METADATA = "SYNCABLE_PROVIDER_METADATA";
export type SyncableEntityEvent = 'onCreate' | 'onUpdate' | 'onDelete';
export interface SyncableEntityBinding {
    entity: Function;
    idField?: string;
    events?: SyncableEntityEvent[];
    enabled?: boolean;
}
export interface SyncableProviderOptions {
    name: string;
    entityBinding?: SyncableEntityBinding;
    nextTouchMinutes?: number;
    attempts?: number;
    maxConcurrency?: number;
}
export declare const SYNCABLE_ENTITY_BINDINGS: Map<Function, {
    serviceName: string;
    config: SyncableEntityBinding;
}[]>;
export declare const SYNCABLE_PROVIDER_OPTIONS: Map<string, SyncableProviderOptions>;
export declare const SyncableProvider: (options: SyncableProviderOptions) => import("@nestjs/common").CustomDecorator<string>;
export declare function getProviderOptions(name: string): SyncableProviderOptions | undefined;
export declare function getEntityBindings(entity: Function): {
    serviceName: string;
    config: SyncableEntityBinding;
}[];
export declare function hasEntityBindings(entity: Function): boolean;
export declare function getAllBoundEntities(): Function[];
