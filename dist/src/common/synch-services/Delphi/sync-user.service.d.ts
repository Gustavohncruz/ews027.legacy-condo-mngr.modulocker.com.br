import { UserService } from 'src/common/services/delphi/user/user.service';
import { Bus034ResidentService } from 'src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service';
import { ISyncableProvider, ISyncableResult, SyncableLegacyModel } from 'src/components/ec020.syncable.modulocker.com.br';
export declare const SYNC_USER_SERVICE = "sync-user";
export declare class SyncUserService implements ISyncableProvider {
    private readonly userService;
    private readonly bus034ResidentService;
    private readonly logger;
    static incompleteNextTouchMinutes(attempts: number): number;
    constructor(userService: UserService, bus034ResidentService: Bus034ResidentService);
    execute(entity: SyncableLegacyModel): Promise<boolean | ISyncableResult>;
}
