import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { AppBffActivationService } from 'src/common/services/delphi/app-bff/app-bff-activation.service';
import { UserIdentityService } from 'src/common/services/delphi/user/user-identity.service';
import { Ews027Harness, bootstrapEws027Harness, seed } from '../fixtures/ews027-mssql-harness';
import { MCM_A_ID, seedCondoAdminUsers } from '../fixtures/condo-admin-user.fixture';

/**
 * A entrada num modulocker legado pelo QRCode contra **MSSQL real**, com o
 * telefone em duas linhas de `MLUSUARIO`: a da conta da plataforma nova e a de
 * um destinatario sincronizado depois.
 *
 * O vinculo tem de cair na linha da conta — e ela que o app carrega.
 */

jest.setTimeout(600_000);

const TELEFONE = '5511900008001';

describe('AppBffActivationService.addToMcm (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let activation: AppBffActivationService;
    let contaDoTelefone: jest.Mock;

    let daConta: number;
    let doDestinatario: number;

    async function inserir(nome: string): Promise<number> {
        const [row] = await harness.dataSource.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, NMUSUARIO, STUSUARIO, IDREST )
            VALUES ( @0, @1, 0, 2 );
            SELECT CAST(SCOPE_IDENTITY() AS int) AS ID;
        `, [TELEFONE, nome]);
        return Number(row.ID);
    }

    async function vinculos(idUsuario: number): Promise<number> {
        const [row] = await harness.dataSource.query(`
            SELECT COUNT(*) N FROM MLGRUPOUSUARIO_MLUSUARIO WHERE IDUSUARIO = @0
        `, [idUsuario]);
        return Number(row.N);
    }

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        await seedCondoAdminUsers(harness.dataSource);

        /** O sindico do modulocker A com endereco nele: e dele que o grupo e o endereco saem. */
        await seed(harness.dataSource, async (insert) => {
            await insert('MLUF', { IDUF: 81, UF: 'SP', DSUF: 'SAO PAULO' });
            await insert('MLCIDADE', { IDCIDADE: 81, DSCIDADE: 'SAO PAULO', CODCIDADE: '3550308', IDFUSOHORARIO: 1, IDUF: 81 });
        });
        await harness.dataSource.query(`
            UPDATE MLENDERECO SET IDCIDADE = 81 WHERE IDENDERECO = 6100;
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM ) VALUES ( 6100, 6010, @0 );
        `, [MCM_A_ID]);

        contaDoTelefone = jest.fn();

        activation = new AppBffActivationService(
            harness.dataSource,
            { sendActivationToken: jest.fn() } as any,
            new UserIdentityService(harness.dataSource, { accountByPhone: contaDoTelefone } as any),
            { record: jest.fn() } as any,
        );
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    beforeEach(async () => {
        await harness.dataSource.query(`
            DELETE GU FROM MLGRUPOUSUARIO_MLUSUARIO GU JOIN MLUSUARIO U ON U.IDUSUARIO = GU.IDUSUARIO WHERE U.TELEFONE = @0;
            DELETE C FROM MLCOMPLEMENTO C JOIN MLUSUARIO_MLENDERECO UE ON UE.IDENDERECO = C.IDENDERECO JOIN MLUSUARIO U ON U.IDUSUARIO = UE.IDUSUARIO WHERE U.TELEFONE = @0;
            DELETE UE FROM MLUSUARIO_MLENDERECO UE JOIN MLUSUARIO U ON U.IDUSUARIO = UE.IDUSUARIO WHERE U.TELEFONE = @0;
            DELETE FROM MLUSUARIO WHERE TELEFONE = @0;
        `, [TELEFONE]);
        daConta = await inserir('PESSOA DA CONTA');
        doDestinatario = await inserir('DESTINATARIO SINCRONIZADO');
        contaDoTelefone.mockReset();
    });

    it('com conta na plataforma nova, o vinculo vai para a linha dela', async () => {

        contaDoTelefone.mockResolvedValue({
            code: MessageBusResponseCode.Ok,
            payload: { residentId: 'conta', mlUsuarioIdx: daConta },
        });

        const result = await activation.addToMcm({ phone: TELEFONE, idMcm: MCM_A_ID });

        expect(result.idUsuario).toBe(daConta);
        expect(await vinculos(daConta)).toBe(1);
        expect(await vinculos(doDestinatario)).toBe(0);
    });

    it('sem conta la, vale a regra do Delphi: a linha mais nova', async () => {

        contaDoTelefone.mockResolvedValue({ code: MessageBusResponseCode.NotFound });

        const result = await activation.addToMcm({ phone: TELEFONE, idMcm: MCM_A_ID });

        expect(result.idUsuario).toBe(doDestinatario);
    });
});
