import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';
import { UserIdentityService } from 'src/common/services/delphi/user/user-identity.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';

/**
 * O desempate da busca por telefone contra **MSSQL real**: o mesmo telefone com
 * uma linha de `MLUSUARIO` por destinatario, como o sincronismo do ews034 grava.
 *
 * O unitario prova que o `idUsuario` chega a consulta; aqui e o `ORDER BY` que
 * precisa escolher a linha certa.
 */

jest.setTimeout(600_000);

const TELEFONE = '5511900007438';

describe('UserIdentityService (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let identity: UserIdentityService;
    let contaDoTelefone: jest.Mock;

    let daPessoa: number;
    let doDestinatarioNovo: number;

    async function inserir(nome: string, stUsuario: number): Promise<number> {
        const [row] = await harness.dataSource.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, NMUSUARIO, STUSUARIO, IDREST )
            VALUES ( @0, @1, @2, 2 );
            SELECT CAST(SCOPE_IDENTITY() AS int) AS ID;
        `, [TELEFONE, nome, stUsuario]);
        return Number(row.ID);
    }

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        contaDoTelefone = jest.fn();
        identity = new UserIdentityService(harness.dataSource, { accountByPhone: contaDoTelefone } as any);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    beforeEach(async () => {
        await harness.dataSource.query(`DELETE FROM MLUSUARIO WHERE TELEFONE = @0`, [TELEFONE]);
        daPessoa = await inserir('PESSOA', 0);
        doDestinatarioNovo = await inserir('DESTINATARIO NOVO', 0);
        contaDoTelefone.mockReset();
    });

    it('sem o IDUSUARIO da conta vale a regra do Delphi: a linha mais nova', async () => {

        const result = await identity.ensureByPhone({ phone: TELEFONE });

        expect(result.idUsuario).toBe(doDestinatarioNovo);
        expect(result.reused).toBe(true);
    });

    it('com o IDUSUARIO da conta a linha dela responde, mesmo sendo a mais antiga', async () => {

        const result = await identity.ensureByPhone({ phone: TELEFONE, idUsuario: daPessoa });

        expect(result.idUsuario).toBe(daPessoa);
        expect(result.reused).toBe(true);
    });

    it('IDUSUARIO que nao e deste telefone nao desempata', async () => {

        const result = await identity.ensureByPhone({ phone: TELEFONE, idUsuario: 999_999_999 });

        expect(result.idUsuario).toBe(doDestinatarioNovo);
    });

    it('o STUSUARIO continua antes da conta: a linha bloqueada perde para a ativa', async () => {

        await harness.dataSource.query(`UPDATE MLUSUARIO SET STUSUARIO = 3 WHERE IDUSUARIO = @0`, [daPessoa]);

        const result = await identity.ensureByPhone({ phone: TELEFONE, idUsuario: daPessoa });

        expect(result.idUsuario).toBe(doDestinatarioNovo);
    });

    it('a conta da plataforma nova responde o IDUSUARIO dela', async () => {

        contaDoTelefone.mockResolvedValue({
            code: MessageBusResponseCode.Ok,
            payload: { residentId: 'conta', mlUsuarioIdx: daPessoa },
        });

        expect(await identity.accountOwnerOf(TELEFONE)).toBe(daPessoa);
        expect(contaDoTelefone).toHaveBeenCalledWith({ phone: TELEFONE });
    });

    it('sem conta la, ou com o ews034 fora, nao ha desempate', async () => {

        contaDoTelefone.mockResolvedValueOnce({ code: MessageBusResponseCode.NotFound });
        expect(await identity.accountOwnerOf(TELEFONE)).toBe(0);

        contaDoTelefone.mockRejectedValueOnce(new Error('timeout'));
        expect(await identity.accountOwnerOf(TELEFONE)).toBe(0);
    });
});
