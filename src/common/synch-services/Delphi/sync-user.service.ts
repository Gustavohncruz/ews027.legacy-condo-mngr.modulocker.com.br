import { Injectable, Logger } from '@nestjs/common';
import { UserService } from 'src/common/services/delphi/user/user.service';
import { Bus034ResidentService } from 'src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service';
import { AcceptableCodes } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { ISyncableProvider, ISyncableResult, SyncableLegacyModel, SyncableProvider } from 'src/components/ec020.syncable.modulocker.com.br';

export const SYNC_USER_SERVICE = 'sync-user';

@Injectable()
@SyncableProvider({ name: SYNC_USER_SERVICE })
export class SyncUserService implements ISyncableProvider {

    private readonly logger = new Logger(SyncUserService.name);

    /**
     * Espera pelo cadastro que o usuário ainda está preenchendo no app: voltas
     * aos 0, 2, 4, 6, 8, 23, 38, 53, 113 e 173 minutos. O prazo tem de caber em
     * SYNCABLE_MAX_ATTEMPTS voltas, que é o teto do cron do ec020 seja qual for
     * o `attempts` do decorator; depois de esgotar, o legado só enfileira
     * `sync-user-update`, que não cria o morador no ews034.
     */
    static incompleteNextTouchMinutes(attempts: number): number {
        if (attempts <= 4) return 2;
        if (attempts <= 7) return 15;
        return 60;
    }

    constructor(
        private readonly userService: UserService,
        private readonly bus034ResidentService: Bus034ResidentService,
    ) { }

    public async execute(entity: SyncableLegacyModel): Promise<boolean | ISyncableResult> {

        try {
            this.logger.debug('Starting synch create user -> ' + JSON.stringify(entity, undefined, 2));

            const resident = await this.userService.findByUuidUsuario(entity.entityId);

            if (!resident)
                return {
                    success: false,
                    nextTouchMinutes: SyncUserService.incompleteNextTouchMinutes(entity.attempts),
                    errorMessage: 'cadastro incompleto no legado',
                };

            this.logger.debug(`Syncing create user ${resident.name}`);

            const response = await this.bus034ResidentService.createReseident(resident);

            if (!AcceptableCodes.includes(response.code)) {
                this.logger.error(`Failed to sync create user ${resident.name} : ${response.message}`);
                return false;
            }
            
            this.logger.debug(`Syncing create user response -> \n${JSON.stringify(response, null, 2)}`);

            return true;

        } catch (err) {

            this.logger.debug('Error on synch create user -> ' + JSON.stringify(err, undefined, 2));
            return false;
        }
    }
}