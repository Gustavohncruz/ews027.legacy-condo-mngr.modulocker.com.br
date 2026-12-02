import { PlatformNotificationRequestInterface } from "src/components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.interface";
import { ModulockerDispatchState } from "../modulocker-dispatch-status.service";
export interface WatchedModulocker {
    idMcm: number;
    name: string;
    state: ModulockerDispatchState;
}
export type ModulockerSyncOutcome = 'confirmed' | 'partial' | 'failed' | 'timeout';
export declare const FINAL_STATES: ModulockerDispatchState[];
export declare const isSettled: (modulockers: WatchedModulocker[]) => boolean;
export declare const outcomeOf: (modulockers: WatchedModulocker[], timedOut: boolean) => ModulockerSyncOutcome;
export declare const NOTIFICATION_SOURCE = "ews027";
export declare const WATCH_MINUTES = 15;
export declare const buildNotification: (watch: {
    id: string;
    requesterUserId: string;
    label: string;
}, modulockers: WatchedModulocker[], outcome: ModulockerSyncOutcome) => PlatformNotificationRequestInterface;
