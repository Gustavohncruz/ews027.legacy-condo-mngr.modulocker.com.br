import { DataSource } from "typeorm";
import { SyncableHelper } from "src/components/ec020.syncable.modulocker.com.br/helper/syncable.helper";
import { ModulockerDispatchStatusService } from "../modulocker-dispatch-status.service";
import { TrackedDispatch } from "../modulocker-dispatch-tracker";
import { ModulockerSyncOutcome, WatchedModulocker } from "./modulocker-sync-watch.notification";
export declare const MODULOCKER_SYNC_WATCH_SERVICE = "modulocker-sync-watch";
export interface ModulockerSyncWatch {
    id: string;
    requesterUserId: string;
    scopeCondoIds?: string[];
    label: string;
    dispatches: TrackedDispatch[];
    outcome: ModulockerSyncOutcome | 'empty' | null;
}
export declare class ModulockerSyncWatchService {
    private readonly dataSource;
    private readonly dispatch;
    private readonly syncables;
    constructor(dataSource: DataSource, dispatch: ModulockerDispatchStatusService, syncables: SyncableHelper);
    start(watch: Omit<ModulockerSyncWatch, 'id' | 'outcome'>): Promise<string>;
    load(id: string): Promise<ModulockerSyncWatch | null>;
    finish(id: string, outcome: ModulockerSyncOutcome | 'empty', modulockers: WatchedModulocker[]): Promise<void>;
    evaluate(watch: ModulockerSyncWatch): Promise<WatchedModulocker[]>;
    private static rank;
    private expectedModulockers;
}
