import { DataSource } from 'typeorm';
import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { AppBffPendingService } from 'src/common/services/delphi/app-bff/app-bff-pending.service';
import { UserIdentityService } from 'src/common/services/delphi/user/user-identity.service';
import { UserService } from 'src/common/services/delphi/user/user.service';
import { MlUsuario } from 'src/common/models/delphi/MlUsuario/MlUsuario.entity';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import { MCM_A_ID, seedCondoAdminUsers } from '../fixtures/condo-admin-user.fixture';

/**
 * Com a identidade presa a conta da plataforma nova, o mesmo telefone fica com
 * a linha da conta e as linhas dos destinatarios. Contra **MSSQL real**:
 *
 * - a linha do destinatario nasce com a chave de dados da conta, e nao nula;
 * - a recusa nao apaga a linha da conta, so marca o vinculo. O apagamento de
 *   quem nao tem conta la fica no unitario: o schema do harness nao tem todas
 *   as tabelas do `DELETEUSER`.
 */

jest.setTimeout(600_000);

describe('identidade pela conta · efeitos (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let contaDoTelefone: jest.Mock;
    let identity: UserIdentityService;

    async function linha(idUsuario: number): Promise<{ GUID: string | null } | undefined> {
        const [row] = await harness.dataSource.query(`SELECT GUID FROM MLUSUARIO WHERE IDUSUARIO = @0`, [idUsuario]);
        return row;
    }

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        /** O sindico do modulocker A com endereco nele: e dele que o insert copia o endereco. */
        await seed(harness.dataSource, async (insert) => {
            await insert('MLUF', { IDUF: 91, UF: 'SP', DSUF: 'SAO PAULO' });
            await insert('MLCIDADE', { IDCIDADE: 91, DSCIDADE: 'SAO PAULO', CODCIDADE: '3550308', IDFUSOHORARIO: 1, IDUF: 91 });
        });
        await harness.dataSource.query(`
            UPDATE MLENDERECO SET IDCIDADE = 91 WHERE IDENDERECO = 6100;
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM ) VALUES ( 6100, 6010, @0 );
        `, [MCM_A_ID]);
        contaDoTelefone = jest.fn();
        identity = new UserIdentityService(harness.dataSource, { accountByPhone: contaDoTelefone } as any);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    beforeEach(() => contaDoTelefone.mockReset());

    describe('insert do destinatario', () => {

        function users(dataSource: DataSource): UserService {
            return new UserService(
                dataSource.getRepository(MlUsuario),
                null as any, null as any, null as any, null as any, null as any, null as any,
                dataSource,
            );
        }

        it('grava a chave de dados que chega com ele', async () => {

            const chave = 'd'.repeat(64);
            const uuid = 'D5D5D5D5-0000-4000-8000-000000000001';

            await users(harness.dataSource).insertUserCondo({
                uuidUsuario: uuid, nmUsuario: 'DESTINATARIO', telefone: '5511900009001', guid: chave, modulocker: [{ snMcm: 'MCM-ADM-A', stUsuario: 0 }],
            } as any);

            const [row] = await harness.dataSource.query(`SELECT GUID FROM MLUSUARIO WHERE UUIDUSUARIO = @0`, [uuid]);
            expect(row.GUID).toBe(chave);
        });
    });

    describe('recusa', () => {

        let pending: AppBffPendingService;

        beforeAll(() => {
            pending = new AppBffPendingService(
                harness.dataSource,
                { sendAdmAuthorization: jest.fn(async () => ({ success: true })) } as any,
                identity,
            );
        });

        async function vincularPendente(idUsuario: number): Promise<void> {
            await harness.dataSource.query(`
                DELETE FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @0;
                INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, STUSUARIO ) VALUES ( 6100, @0, 0, 4 );
            `, [idUsuario]);
        }

        it('a linha da conta da plataforma nova fica, com o vinculo recusado', async () => {

            const [{ ID: daConta }] = await harness.dataSource.query(`
                INSERT INTO MLUSUARIO ( TELEFONE, NMUSUARIO, STUSUARIO, IDREST, GUID ) VALUES ( '5511900009002', 'CONTA', 0, 2, @0 );
                SELECT CAST(SCOPE_IDENTITY() AS int) AS ID;
            `, ['e'.repeat(64)]);
            await vincularPendente(daConta);

            contaDoTelefone.mockResolvedValue({ code: MessageBusResponseCode.Ok, payload: { residentId: 'c', mlUsuarioIdx: daConta } });

            await pending.decide([{ userId: String(daConta), mcmRef: String(MCM_A_ID) }], false, 6010);

            expect(await linha(daConta)).toEqual({ GUID: 'e'.repeat(64) });
            const [vinculo] = await harness.dataSource.query(`SELECT STUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @0`, [daConta]);
            expect(Number(vinculo.STUSUARIO)).toBe(5);
        });
    });
});
