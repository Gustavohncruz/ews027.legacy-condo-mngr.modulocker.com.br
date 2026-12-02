import { DataSource } from 'typeorm';
import { AppBffManagerPasswordService } from 'src/common/services/delphi/app-bff/app-bff-manager-password.service';

/**
 * A senha de gestao do sindico, reproduzindo `getClientuserLogin`
 * (`Model.clientUser.pas:5217`), `SetPassword` (`:7516`) e o recorte de
 * `getUserMCMList` que confere a senha (`:6590`).
 *
 * ## O que precisa estar travado
 *
 * **Senha vazia e morador inexistente dao o mesmo `false`.** No Delphi os dois
 * caem no `204`, e distinguir contaria a quem pergunta que aquele usuario
 * existe.
 *
 * **O login confere `IDUSUARIO` e `SENHA` na mesma busca.** Separar em duas
 * consultas abriria a porta para responder diferente quando o usuario existe e a
 * senha esta errada.
 *
 * **A senha vai em texto puro**, como o Delphi grava e compara. Guardar hash
 * aqui quebraria o login pelo Delphi, que atende os mesmos usuarios na mesma
 * base.
 */
describe('AppBffManagerPasswordService', () => {
    const IDUSUARIO = 100001;
    const SENHA = 'segredo';

    let dataSource: { query: jest.Mock };
    let service: AppBffManagerPasswordService;

    beforeEach(() => {
        dataSource = { query: jest.fn() };
        service = new AppBffManagerPasswordService(dataSource as unknown as DataSource);
    });

    describe('tem senha?', () => {

        it('senha preenchida responde que sim', async () => {
            dataSource.query.mockResolvedValueOnce([{ SENHA }]);

            await expect(service.has(IDUSUARIO)).resolves.toBe(true);
        });

        it('senha em branco responde que nao', async () => {
            dataSource.query.mockResolvedValueOnce([{ SENHA: '   ' }]);

            await expect(service.has(IDUSUARIO)).resolves.toBe(false);
        });

        it('morador inexistente responde igual a senha vazia', async () => {
            dataSource.query.mockResolvedValueOnce([]);

            await expect(service.has(IDUSUARIO)).resolves.toBe(false);
        });
    });

    describe('gravar', () => {

        it('grava a senha com quem operou registrado', async () => {
            dataSource.query
                .mockResolvedValueOnce([{ IDUSUARIO }])
                .mockResolvedValueOnce(undefined);

            await expect(service.save(IDUSUARIO, SENHA)).resolves.toBe(true);

            const [sql, params] = dataSource.query.mock.calls[1];
            expect(sql).toContain('SET SENHA');
            expect(sql).toContain('IDREST = 2');
            expect(params).toEqual([IDUSUARIO, SENHA]);
        });

        it('nao grava senha de morador que nao e do legado', async () => {
            dataSource.query.mockResolvedValueOnce([]);

            await expect(service.save(IDUSUARIO, SENHA)).resolves.toBe(false);
            expect(dataSource.query).toHaveBeenCalledTimes(1);
        });
    });

    describe('login', () => {

        it('confere usuario e senha na mesma busca e devolve os modulockers', async () => {
            dataSource.query
                .mockResolvedValueOnce([{ IDUSUARIO }])
                .mockResolvedValueOnce([{ IDMCM: 4001 }, { IDMCM: 4002 }, { IDMCM: 4001 }]);

            const entrou = await service.login(IDUSUARIO, SENHA);

            const [sql, params] = dataSource.query.mock.calls[0];
            expect(sql).toContain('AND SENHA = @1');
            expect(params).toEqual([IDUSUARIO, SENHA]);
            // repetido sai uma vez so
            expect(entrou).toEqual({ userId: String(IDUSUARIO), mcmIds: [4001, 4002] });
        });

        it('senha errada nao chega a buscar modulocker', async () => {
            dataSource.query.mockResolvedValueOnce([]);

            await expect(service.login(IDUSUARIO, 'outra')).resolves.toBeUndefined();
            expect(dataSource.query).toHaveBeenCalledTimes(1);
        });
    });
});
