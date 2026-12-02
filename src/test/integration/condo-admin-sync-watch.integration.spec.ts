import { DataSource } from 'typeorm';
import { ModulockerDispatchStatusService } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-status.service';
import { ModulockerDispatchTracker, TrackedDispatch } from 'src/common/services/delphi/condo-admin/modulocker-dispatch-tracker';
import { ModulockerSyncWatchService } from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.service';
import { ModulockerSyncWatchProvider } from 'src/common/services/delphi/condo-admin/sync-watch/modulocker-sync-watch.provider';
import { SyncableHelper } from 'src/components/ec020.syncable.modulocker.com.br/helper/syncable.helper';
import { BusPlatformNotificationService } from 'src/components/ec016.message.bus.modulocker.com.br/ews003/platform-notification/platform-notification.service';
import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { ModulockerSyncWatch1792700000000 } from '../../../migration/sqlserver/migrations/261022/1792700000000-modulocker-sync-watch';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import { CONDO_A_UUID } from '../fixtures/condo-admin-user.fixture';
import {
    CARLA_ID,
    FABIO_ID,
    MCM_C1_ID,
    MCM_C2_ID,
    seedCondoAdminLegacyUsers,
} from '../fixtures/condo-admin-legacy-user.fixture';

/**
 * O acompanhamento de uma operação até o modulocker, contra **MSSQL real**.
 *
 * O que precisa estar travado:
 *
 * - o aviso gravado em `MLTASKTRAY` é registrado para a requisição que o
 *   acompanha, e só para ela;
 * - o syncable só termina quando todos os modulockers chegaram ao fim, e o
 *   aviso diz em quais confirmou, falhou ou estava offline;
 * - esgotado o prazo, sai o aviso "sem confirmação";
 * - o escopo do gestor recorta os modulockers do aviso.
 */

jest.setTimeout(600_000);

describe('Acompanhamento até o modulocker (integração · MSSQL)', () => {

    const REQUESTER = '7a7a7a7a-0000-4000-8000-000000000001';

    let harness: Ews027Harness;
    let dataSource: DataSource;
    let dispatch: ModulockerDispatchStatusService;
    let watches: ModulockerSyncWatchService;
    let provider: ModulockerSyncWatchProvider;
    let creator: jest.Mock;
    let request: jest.Mock;
    let tid = 900_000;

    beforeAll(async () => {

        harness = await bootstrapEws027Harness();
        dataSource = harness.dataSource;

        await seedCondoAdminLegacyUsers(dataSource);
        await new ModulockerSyncWatch1792700000000().up(dataSource.createQueryRunner());

        dispatch = new ModulockerDispatchStatusService(dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    beforeEach(() => {

        creator = jest.fn(async () => ({}));
        request = jest.fn(async () => ({ code: MessageBusResponseCode.Created, message: '' }));

        watches = new ModulockerSyncWatchService(dataSource, dispatch, { creator } as unknown as SyncableHelper);
        provider = new ModulockerSyncWatchProvider(watches, { request } as unknown as BusPlatformNotificationService);
    });

    /** O aviso de usuário que a operação grava, dentro de uma requisição acompanhada. */
    const enqueueFor = async (idUsuario: number): Promise<TrackedDispatch[]> => {

        const tracked: TrackedDispatch[] = [];

        await ModulockerDispatchTracker.run(tracked, () =>
            dataSource.transaction((tx) => dispatch.enqueue(tx, 'users', { idUsuario }, 'teste')));

        return tracked;
    };

    /** O serviço de fila do Delphi expandiu o aviso; cada modulocker com o comando e, se houver, a confirmação. */
    const settle = async (idTaskTray: number, commands: Array<{ idMcm: number; stCmd: number; result?: number }>) => {

        await dataSource.query(`UPDATE MLTASKTRAY SET STTASK = 2 WHERE IDTASKTRAY = @0`, [idTaskTray]);

        for (const command of commands) {

            tid += 1;

            const [{ ID }] = await dataSource.query(`
                INSERT INTO MLQUEUECMD ( DTCMD, STCMD, BODY, IDMCM ) VALUES ( GETDATE(), @0, @1, @2 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [command.stCmd, JSON.stringify({ tid, action: 0 }), command.idMcm]);

            await dataSource.query(`INSERT INTO MLQUEUECMDTASKTRAY ( IDTASKTRAY, IDQUEUECMD ) VALUES ( @0, @1 )`, [idTaskTray, ID]);

            if (command.result !== undefined)
                await dataSource.query(`
                    INSERT INTO MLMCMACTIONACK ( IDMCM, DTSYN, DTACK, STMCMACTIONACK, TID, STRESULT )
                    VALUES ( @0, GETDATE(), GETDATE(), 0, @1, @2 )
                `, [command.idMcm, tid, command.result]);
        }
    };

    const outcomeOf = async (id: string) => (await watches.load(id)).outcome;

    it('o aviso gravado é registrado na requisição acompanhada, e fora dela não', async () => {

        const tracked = await enqueueFor(CARLA_ID);

        expect(tracked).toEqual([{ idTaskTray: expect.any(Number), task: 1, idUsuario: CARLA_ID, idMcm: undefined }]);

        const [task] = await dataSource.query(`SELECT TPTASK, IDUSUARIO FROM MLTASKTRAY WHERE IDTASKTRAY = @0`, [tracked[0].idTaskTray]);
        expect(task).toEqual({ TPTASK: 1, IDUSUARIO: CARLA_ID });

        const outside = await dataSource.transaction((tx) => dispatch.enqueue(tx, 'users', { idUsuario: CARLA_ID }, 'teste'));
        expect(outside).toBeGreaterThan(tracked[0].idTaskTray);
    });

    it('espera a fila e, confirmado nos dois modulockers, avisa sucesso', async () => {

        const dispatches = await enqueueFor(CARLA_ID);
        const id = await watches.start({ requesterUserId: REQUESTER, label: 'Altera o morador 6301 no legado', dispatches });

        expect(creator).toHaveBeenCalledWith(id, 'modulocker-sync-watch');

        const waiting = await provider.execute({ entityId: id, attempts: 1 } as any);

        expect(waiting).toEqual(expect.objectContaining({ success: false, nextTouchMinutes: 1 }));
        expect(request).not.toHaveBeenCalled();

        await settle(dispatches[0].idTaskTray, [
            { idMcm: MCM_C1_ID, stCmd: 4, result: 0 },
            { idMcm: MCM_C2_ID, stCmd: 4, result: 0 },
        ]);

        expect(await provider.execute({ entityId: id, attempts: 2 } as any)).toEqual({ success: true });

        expect(request).toHaveBeenCalledWith({
            source: 'ews027',
            senderType: 'system',
            recipientUserIds: [REQUESTER],
            title: 'Modulocker sincronizado',
            body: 'Altera o morador 6301 no legado. Confirmado em: MCM-ADM-C1 (PORTARIA C1), MCM-ADM-C2 (PORTARIA C2).',
            severity: 'success',
            subject: { type: 'ModulockerSync', id, label: 'Altera o morador 6301 no legado' },
            dedupKey: `modulocker-sync:${id}`,
        });
        expect(await outcomeOf(id)).toBe('confirmed');
    });

    it('confirmado num e com erro no outro é parcial', async () => {

        const dispatches = await enqueueFor(CARLA_ID);
        const id = await watches.start({ requesterUserId: REQUESTER, label: 'Reenvia o morador', dispatches });

        await settle(dispatches[0].idTaskTray, [
            { idMcm: MCM_C1_ID, stCmd: 4, result: 0 },
            { idMcm: MCM_C2_ID, stCmd: 8 },
        ]);

        await provider.execute({ entityId: id, attempts: 1 } as any);

        expect(request.mock.calls[0][0]).toEqual(expect.objectContaining({
            title: 'Sincronização parcial com o modulocker',
            severity: 'warning',
            body: 'Reenvia o morador. Confirmado em: MCM-ADM-C1 (PORTARIA C1). Falhou em: MCM-ADM-C2 (PORTARIA C2).',
        }));
        expect(await outcomeOf(id)).toBe('partial');
    });

    it('modulocker offline, que a fila não alcançou, conta como falha', async () => {

        const dispatches = await enqueueFor(FABIO_ID);
        const id = await watches.start({ requesterUserId: REQUESTER, label: 'Altera o morador 6303 no legado', dispatches });

        await settle(dispatches[0].idTaskTray, []);

        await provider.execute({ entityId: id, attempts: 1 } as any);

        expect(request.mock.calls[0][0]).toEqual(expect.objectContaining({
            title: 'Falha na sincronização com o modulocker',
            severity: 'error',
            body: 'Altera o morador 6303 no legado. Offline, não recebeu: MCM-ADM-C1 (PORTARIA C1).',
        }));
        expect(await outcomeOf(id)).toBe('failed');
    });

    it('esgotado o prazo, avisa sem confirmação', async () => {

        const dispatches = await enqueueFor(CARLA_ID);
        const id = await watches.start({ requesterUserId: REQUESTER, label: 'Altera o morador 6301 no legado', dispatches });

        await settle(dispatches[0].idTaskTray, [
            { idMcm: MCM_C1_ID, stCmd: 4, result: 0 },
            { idMcm: MCM_C2_ID, stCmd: 1 },
        ]);

        const late = await provider.execute({ entityId: id, attempts: 5 } as any);
        expect(late).toEqual(expect.objectContaining({ success: false, nextTouchMinutes: 2 }));

        await provider.onExhausted({ entityId: id } as any);

        expect(request.mock.calls[0][0]).toEqual(expect.objectContaining({
            title: 'Modulocker sem confirmação',
            severity: 'warning',
            body: 'Altera o morador 6301 no legado. Confirmado em: MCM-ADM-C1 (PORTARIA C1). Sem resposta em 15 minutos: MCM-ADM-C2 (PORTARIA C2).',
        }));
        expect(await outcomeOf(id)).toBe('timeout');
    });

    it('o gestor só é avisado dos modulockers do escopo dele', async () => {

        const dispatches = await enqueueFor(CARLA_ID);
        const id = await watches.start({
            requesterUserId: REQUESTER, scopeCondoIds: [CONDO_A_UUID], label: 'Altera o morador', dispatches,
        });

        expect(await provider.execute({ entityId: id, attempts: 1 } as any)).toEqual({ success: true });
        expect(request).not.toHaveBeenCalled();
        expect(await outcomeOf(id)).toBe('empty');
    });

    it('o ews003 recusou: a volta falha e tenta de novo, sem gravar o desfecho', async () => {

        request.mockResolvedValue({ code: MessageBusResponseCode.Error, message: 'fora do ar' });

        const dispatches = await enqueueFor(FABIO_ID);
        const id = await watches.start({ requesterUserId: REQUESTER, label: 'Altera o morador', dispatches });

        await settle(dispatches[0].idTaskTray, []);

        expect(await provider.execute({ entityId: id, attempts: 1 } as any))
            .toEqual(expect.objectContaining({ success: false, errorMessage: 'ews003: fora do ar' }));
        expect(await outcomeOf(id)).toBeNull();
    });
});
