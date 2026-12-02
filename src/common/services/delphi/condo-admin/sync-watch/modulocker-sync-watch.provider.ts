import { Injectable, Logger } from "@nestjs/common";
import { SyncableProvider } from "src/components/ec020.syncable.modulocker.com.br/decorator/syncable-provider.decorator";
import { ISyncableProvider } from "src/components/ec020.syncable.modulocker.com.br/provider/syncable-provider.interface";
import { ISyncableResult } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable.interface";
import { SYNCABLE_MAX_ATTEMPTS } from "src/components/ec020.syncable.modulocker.com.br/syncable";
import { SyncableModel } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable.entity";
import { SyncableLegacyModel } from "src/components/ec020.syncable.modulocker.com.br/entity/syncable-legacy.entity";
import { BusPlatformNotificationService } from "src/components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.service";
import { MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { MODULOCKER_SYNC_WATCH_SERVICE, ModulockerSyncWatch, ModulockerSyncWatchService } from "./modulocker-sync-watch.service";
import {
    WatchedModulocker,
    buildNotification,
    isSettled,
    outcomeOf,
} from "./modulocker-sync-watch.notification";

/**
 * Acompanha a operação até o fim da fila do Delphi e avisa no sininho de quem a
 * fez: confirmado, falha (inclusive modulocker offline) ou, esgotado o prazo,
 * sem confirmação.
 *
 * O modulocker confirma em cerca de 20 s (mediana em dev) e o Delphi desiste de
 * um comando em cerca de 80 s: as primeiras voltas são de minuto em minuto.
 * Cada volta "ainda não acabou" fica registrada como tentativa em `tbl_901`,
 * que é como o ec020 conta o prazo.
 *
 * O prazo cabe em {@link SYNCABLE_MAX_ATTEMPTS} voltas porque o cron do ec020
 * para de pegar o syncable nesse teto global, seja qual for o `attempts` do
 * decorator: com mais tentativas ele nunca chegaria a esgotar.
 */
@Injectable()
@SyncableProvider({ name: MODULOCKER_SYNC_WATCH_SERVICE, nextTouchMinutes: 1, attempts: SYNCABLE_MAX_ATTEMPTS })
export class ModulockerSyncWatchProvider implements ISyncableProvider {

    /** Voltas aos 0, 1, 2, 3, 5, 7, 9, 11, 13 e 15 minutos: o prazo de `WATCH_MINUTES`. */
    private static readonly FAST_ATTEMPTS = 3;

    private readonly logger = new Logger(ModulockerSyncWatchProvider.name);

    constructor(
        private readonly watches: ModulockerSyncWatchService,
        private readonly notifications: BusPlatformNotificationService,
    ) { }

    async execute(entity: SyncableLegacyModel): Promise<ISyncableResult> {

        const watch = await this.watches.load(entity.entityId);

        if (!watch || watch.outcome) return { success: true };

        const modulockers = await this.watches.evaluate(watch);

        if (!modulockers.length) {
            await this.watches.finish(watch.id, 'empty', modulockers);
            return { success: true };
        }

        if (!isSettled(modulockers))
            return {
                success: false,
                nextTouchMinutes: entity.attempts <= ModulockerSyncWatchProvider.FAST_ATTEMPTS ? 1 : 2,
                errorMessage: `aguardando o modulocker: ${modulockers.map((mcm) => `${mcm.name} ${mcm.state}`).join(', ')}`,
            };

        return this.conclude(watch, modulockers, false);
    }

    async onExhausted(entity: SyncableModel): Promise<void> {

        const watch = await this.watches.load(entity.entityId);

        if (!watch || watch.outcome) return;

        await this.conclude(watch, await this.watches.evaluate(watch), true);
    }

    /**
     * Notifica e grava o desfecho. Se o ews003 não aceitar, a volta falha e o
     * syncable tenta de novo: o `dedupKey` impede o aviso em dobro.
     */
    private async conclude(watch: ModulockerSyncWatch, modulockers: WatchedModulocker[], timedOut: boolean): Promise<ISyncableResult> {

        const outcome = outcomeOf(modulockers, timedOut);
        const response = await this.notifications.request(buildNotification(watch, modulockers, outcome));

        if (![MessageBusResponseCode.Ok, MessageBusResponseCode.Created].includes(response.code)) {
            this.logger.warn(`Aviso do acompanhamento ${watch.id} não aceito pelo ews003: ${response.message}`);
            return { success: false, nextTouchMinutes: 1, errorMessage: `ews003: ${response.message}` };
        }

        await this.watches.finish(watch.id, outcome, modulockers);

        return { success: true };
    }
}
