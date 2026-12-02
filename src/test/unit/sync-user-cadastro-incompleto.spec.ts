import { SyncUserService } from 'src/common/synch-services/Delphi/sync-user.service';
import { UserService } from 'src/common/services/delphi/user/user.service';
import { Bus034ResidentService } from 'src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service';
import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { SyncableLegacyModel } from 'src/components/ec020.syncable.modulocker.com.br';
import { SYNCABLE_MAX_ATTEMPTS } from 'src/components/ec020.syncable.modulocker.com.br/syncable';

/**
 * A criação do morador no ews034 enquanto o cadastro do app antigo ainda está
 * sem complemento.
 *
 * O que precisa estar travado: a volta incompleta não chama o ews034, espera
 * mais a cada faixa de tentativas, e o prazo todo cabe no teto de tentativas
 * do ec020.
 */
describe('Criação de usuário com cadastro incompleto', () => {

    const UUID = 'E7E6C996-0000-4000-8000-000000000001';

    let findByUuidUsuario: jest.Mock;
    let createReseident: jest.Mock;
    let service: SyncUserService;

    const entityAt = (attempts: number) => ({ entityId: UUID, attempts }) as SyncableLegacyModel;

    beforeEach(() => {

        findByUuidUsuario = jest.fn();
        createReseident = jest.fn(async () => ({ code: MessageBusResponseCode.Ok, message: 'ok' }));

        service = new SyncUserService(
            { findByUuidUsuario } as unknown as UserService,
            { createReseident } as unknown as Bus034ResidentService,
        );
    });

    it('não chama o ews034 e pede nova volta enquanto o legado não devolve o usuário', async () => {

        findByUuidUsuario.mockResolvedValue(null);

        const result = await service.execute(entityAt(1));

        expect(createReseident).not.toHaveBeenCalled();
        expect(result).toEqual({ success: false, nextTouchMinutes: 2, errorMessage: 'cadastro incompleto no legado' });
    });

    it('espaça as voltas conforme as tentativas avançam', async () => {

        findByUuidUsuario.mockResolvedValue(null);

        const waits: number[] = [];
        for (let attempts = 1; attempts <= SYNCABLE_MAX_ATTEMPTS; attempts++)
            waits.push(((await service.execute(entityAt(attempts))) as { nextTouchMinutes: number }).nextTouchMinutes);

        expect(waits).toEqual([2, 2, 2, 2, 15, 15, 15, 60, 60, 60]);
    });

    it('cria no ews034 quando o cadastro está completo', async () => {

        const resident = { id: UUID, name: 'ROBERTO SILVA' };
        findByUuidUsuario.mockResolvedValue(resident);

        expect(await service.execute(entityAt(9))).toBe(true);
        expect(createReseident).toHaveBeenCalledWith(resident);
    });
});
