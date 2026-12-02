"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildNotification = exports.WATCH_MINUTES = exports.NOTIFICATION_SOURCE = exports.outcomeOf = exports.isSettled = exports.FINAL_STATES = void 0;
exports.FINAL_STATES = ['confirmed', 'failed', 'not-dispatched'];
const isSettled = (modulockers) => modulockers.every((mcm) => exports.FINAL_STATES.includes(mcm.state));
exports.isSettled = isSettled;
const outcomeOf = (modulockers, timedOut) => {
    if (timedOut && !(0, exports.isSettled)(modulockers))
        return 'timeout';
    const confirmed = modulockers.filter((mcm) => mcm.state === 'confirmed').length;
    if (confirmed === modulockers.length)
        return 'confirmed';
    return confirmed ? 'partial' : 'failed';
};
exports.outcomeOf = outcomeOf;
exports.NOTIFICATION_SOURCE = 'ews027';
exports.WATCH_MINUTES = 15;
const TITLES = {
    confirmed: { title: 'Modulocker sincronizado', severity: 'success' },
    partial: { title: 'Sincronização parcial com o modulocker', severity: 'warning' },
    failed: { title: 'Falha na sincronização com o modulocker', severity: 'error' },
    timeout: { title: 'Modulocker sem confirmação', severity: 'warning' },
};
const MAX_BODY = 1000;
const buildNotification = (watch, modulockers, outcome) => {
    const names = (states) => modulockers.filter((mcm) => states.includes(mcm.state)).map((mcm) => mcm.name);
    const parts = [
        [`Confirmado em`, names(['confirmed'])],
        [`Falhou em`, names(['failed'])],
        [`Offline, não recebeu`, names(['not-dispatched'])],
        [`Sem resposta em ${exports.WATCH_MINUTES} minutos`, names(['never-sent', 'queued', 'sending', 'awaiting-confirmation'])],
    ];
    const body = [
        `${watch.label}.`,
        ...parts.filter(([, list]) => list.length).map(([caption, list]) => `${caption}: ${list.join(', ')}.`),
    ].join(' ');
    return {
        source: exports.NOTIFICATION_SOURCE,
        senderType: 'system',
        recipientUserIds: [watch.requesterUserId],
        title: TITLES[outcome].title,
        body: body.length > MAX_BODY ? `${body.slice(0, MAX_BODY - 1)}…` : body,
        severity: TITLES[outcome].severity,
        subject: { type: 'ModulockerSync', id: watch.id, label: watch.label.slice(0, 200) },
        dedupKey: `modulocker-sync:${watch.id}`,
    };
};
exports.buildNotification = buildNotification;
//# sourceMappingURL=modulocker-sync-watch.notification.js.map