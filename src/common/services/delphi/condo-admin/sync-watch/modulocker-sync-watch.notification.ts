import { PlatformNotificationRequestInterface } from "src/components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.interface";
import { ModulockerDispatchState } from "../modulocker-dispatch-status.service";

/** Um modulocker que a operação devia alcançar, e onde o aviso dela está nele. */
export interface WatchedModulocker {
    idMcm: number;
    name: string;
    state: ModulockerDispatchState;
}

export type ModulockerSyncOutcome = 'confirmed' | 'partial' | 'failed' | 'timeout';

/**
 * Os estados em que o Delphi não faz mais nada pelo aviso. `not-dispatched` é o
 * modulocker offline ou sem IP quando a fila gerou os comandos: ele não recebe
 * este aviso, e por isso conta como falha.
 */
export const FINAL_STATES: ModulockerDispatchState[] = ['confirmed', 'failed', 'not-dispatched'];

export const isSettled = (modulockers: WatchedModulocker[]): boolean =>
    modulockers.every((mcm) => FINAL_STATES.includes(mcm.state));

export const outcomeOf = (modulockers: WatchedModulocker[], timedOut: boolean): ModulockerSyncOutcome => {

    if (timedOut && !isSettled(modulockers)) return 'timeout';

    const confirmed = modulockers.filter((mcm) => mcm.state === 'confirmed').length;

    if (confirmed === modulockers.length) return 'confirmed';

    return confirmed ? 'partial' : 'failed';
};

export const NOTIFICATION_SOURCE = 'ews027';

/** O prazo que o syncable dá ao modulocker, em minutos, como aparece no texto. */
export const WATCH_MINUTES = 15;

const TITLES: Record<ModulockerSyncOutcome, { title: string; severity: PlatformNotificationRequestInterface['severity'] }> = {
    confirmed: { title: 'Modulocker sincronizado', severity: 'success' },
    partial: { title: 'Sincronização parcial com o modulocker', severity: 'warning' },
    failed: { title: 'Falha na sincronização com o modulocker', severity: 'error' },
    timeout: { title: 'Modulocker sem confirmação', severity: 'warning' },
};

/** O limite do `body` no ews003. */
const MAX_BODY = 1000;

export const buildNotification = (
    watch: { id: string; requesterUserId: string; label: string },
    modulockers: WatchedModulocker[],
    outcome: ModulockerSyncOutcome,
): PlatformNotificationRequestInterface => {

    const names = (states: ModulockerDispatchState[]) =>
        modulockers.filter((mcm) => states.includes(mcm.state)).map((mcm) => mcm.name);

    const parts = [
        [`Confirmado em`, names(['confirmed'])],
        [`Falhou em`, names(['failed'])],
        [`Offline, não recebeu`, names(['not-dispatched'])],
        [`Sem resposta em ${WATCH_MINUTES} minutos`, names(['never-sent', 'queued', 'sending', 'awaiting-confirmation'])],
    ] as const;

    const body = [
        `${watch.label}.`,
        ...parts.filter(([, list]) => list.length).map(([caption, list]) => `${caption}: ${list.join(', ')}.`),
    ].join(' ');

    return {
        source: NOTIFICATION_SOURCE,
        senderType: 'system',
        recipientUserIds: [watch.requesterUserId],
        title: TITLES[outcome].title,
        body: body.length > MAX_BODY ? `${body.slice(0, MAX_BODY - 1)}…` : body,
        severity: TITLES[outcome].severity,
        subject: { type: 'ModulockerSync', id: watch.id, label: watch.label.slice(0, 200) },
        dedupKey: `modulocker-sync:${watch.id}`,
    };
};
