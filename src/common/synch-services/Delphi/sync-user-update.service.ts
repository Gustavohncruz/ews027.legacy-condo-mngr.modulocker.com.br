import { Injectable, Logger } from '@nestjs/common';
import { UserService } from 'src/common/services/delphi/user/user.service';
import { Bus034ResidentService } from 'src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service';
import { AcceptableCodes } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { ISyncableProvider, SyncableLegacyModel, SyncableProvider } from 'src/components/ec020.syncable.modulocker.com.br';

export const SYNC_USER_SERVICE = 'sync-user-update';

@Injectable()
@SyncableProvider({ name: SYNC_USER_SERVICE })
export class SyncUserUpdateService implements ISyncableProvider {

    private readonly logger = new Logger(SyncUserUpdateService.name);

    constructor(
        private readonly userService: UserService,
        private readonly bus034ResidentService: Bus034ResidentService,
    ) { }

    public async execute(entity: SyncableLegacyModel): Promise<boolean> {

        try {
            this.logger.debug('Starting synch update user -> ' + JSON.stringify(entity, undefined, 2));

            const resident = await this.userService.findByUuidUsuario(entity.entityId, true);

            this.logger.debug(`Syncing update user ${resident.name}`);

            const response = await this.bus034ResidentService.updateReseident(resident);

            if (!AcceptableCodes.includes(response.code)) {
                this.logger.error(`Failed to sync update user ${resident.name} : ${response.message}`);
                return false;
            }

            this.logger.debug(`Syncing update user response -> \n${JSON.stringify(response, null, 2)}`);

            return true;

        } catch (err) {

            this.logger.debug('Error on synch update user -> ' + JSON.stringify(err, undefined, 2));
            return false;
        }
    }
}