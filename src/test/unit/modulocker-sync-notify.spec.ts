import { Reflector } from '@nestjs/core';
import { defer, lastValueFrom, of } from 'rxjs';
import { AUDIT_HTTP_META } from 'src/components/ec022.audit-log.modulocker.com.br';
import { AccountTypes } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';
import { ModulockerSyncNotifyInterceptor } from 'src/common/interceptors/modulocker-sync-notify.interceptor';
import { ModulockerDispatchTracker } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-tracker';
import { ModulockerSyncWatchService } from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.service';
import {
    WatchedModulocker,
    buildNotification,
    outcomeOf,
} from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.notification';

/**
 * O interceptor que liga a escrita da gestão do condomínio ao acompanhamento
 * até o modulocker.
 *
 * O que precisa estar travado: só a escrita que deu certo e deixou aviso na
 * fila é acompanhada; o gestor leva o escopo dele; e o acompanhamento que não
 * começa não muda a resposta.
 */
describe('Aviso de sincronização com o modulocker', () => {

    const USER_ID = '7A7A7A7A-0000-4000-8000-000000000001';
    const CONDO = 'AAAAAAAA-0000-4000-8000-000000000001';

    let start: jest.Mock;
    let interceptor: ModulockerSyncNotifyInterceptor;

    const handler = () => undefined;

    beforeEach(() => {

        start = jest.fn(async () => 'watch-id');

        const reflector = new Reflector();
        Reflect.defineMetadata(AUDIT_HTTP_META, { description: (req: any) => `Altera o morador ${req.params.id} no legado` }, handler);

        interceptor = new ModulockerSyncNotifyInterceptor(reflector, { start } as unknown as ModulockerSyncWatchService);
    });

    const contextOf = (request: Record<string, unknown>) => ({
        switchToHttp: () => ({ getRequest: () => request }),
        getHandler: () => handler,
    }) as any;

    const backoffice = { method: 'PATCH', params: { id: '42' }, user: { id: USER_ID, accountType: AccountTypes.backoffice } };

    /** A rota que grava um aviso na fila, como o `enqueue` faz. */
    const writes = (response: unknown = { ok: true }) => ({
        handle: () => defer(async () => {
            ModulockerDispatchTracker.record({ idTaskTray: 501, task: 1, idUsuario: 42 });
            return response;
        }),
    });

    it('a escrita que avisou a fila começa o acompanhamento, com a descrição da auditoria', async () => {

        const response = await lastValueFrom(interceptor.intercept(contextOf(backoffice), writes()));

        expect(response).toEqual({ ok: true });
        expect(start).toHaveBeenCalledWith({
            requesterUserId: USER_ID.toLowerCase(),
            scopeCondoIds: undefined,
            label: 'Altera o morador 42 no legado',
            dispatches: [{ idTaskTray: 501, task: 1, idUsuario: 42 }],
        });
    });

    it('o gestor leva os condomínios da sessão como escopo', async () => {

        const manager = { ...backoffice, user: { id: USER_ID, accountType: AccountTypes.condomanager, condoIds: [CONDO] } };

        await lastValueFrom(interceptor.intercept(contextOf(manager), writes()));

        expect(start.mock.calls[0][0].scopeCondoIds).toEqual([CONDO.toLowerCase()]);
    });

    it('escrita sem aviso na fila não é acompanhada', async () => {

        await lastValueFrom(interceptor.intercept(contextOf(backoffice), { handle: () => of({ ok: true }) }));

        expect(start).not.toHaveBeenCalled();
    });

    it('escrita que falhou não é acompanhada', async () => {

        const failing = {
            handle: () => defer(async () => {
                ModulockerDispatchTracker.record({ idTaskTray: 502, task: 1, idUsuario: 42 });
                throw new Error('recusado');
            }),
        };

        await expect(lastValueFrom(interceptor.intercept(contextOf(backoffice), failing))).rejects.toThrow('recusado');
        expect(start).not.toHaveBeenCalled();
    });

    it('leitura passa direto', async () => {

        const read = { handle: jest.fn(() => of({ ok: true })) };

        await lastValueFrom(interceptor.intercept(contextOf({ ...backoffice, method: 'GET' }), read));

        expect(read.handle).toHaveBeenCalled();
        expect(start).not.toHaveBeenCalled();
    });

    it('o acompanhamento que não começa não muda a resposta', async () => {

        start.mockRejectedValue(new Error('banco fora'));

        await expect(lastValueFrom(interceptor.intercept(contextOf(backoffice), writes({ id: 9 })))).resolves.toEqual({ id: 9 });
    });

    it('fora de uma requisição acompanhada, registrar não faz nada', () => {

        expect(() => ModulockerDispatchTracker.record({ idTaskTray: 503, task: 1 })).not.toThrow();
    });
});

describe('Texto do aviso', () => {

    const watch = { id: 'w1', requesterUserId: 'u1', label: 'Remove o morador 1 do legado' };

    it('sem nenhum confirmado é falha; com algum, parcial', () => {

        expect(outcomeOf([{ idMcm: 1, name: 'A', state: 'failed' }], false)).toBe('failed');
        expect(outcomeOf([{ idMcm: 1, name: 'A', state: 'failed' }, { idMcm: 2, name: 'B', state: 'confirmed' }], false)).toBe('partial');
        expect(outcomeOf([{ idMcm: 1, name: 'A', state: 'sending' }], true)).toBe('timeout');
    });

    it('o texto cabe no limite do ews003', () => {

        const many: WatchedModulocker[] = Array.from({ length: 200 }, (_, index) => ({
            idMcm: index, name: `MODULOCKER-${index}`, state: 'confirmed',
        }));

        expect(buildNotification(watch, many, 'confirmed').body.length).toBeLessThanOrEqual(1000);
    });
});
