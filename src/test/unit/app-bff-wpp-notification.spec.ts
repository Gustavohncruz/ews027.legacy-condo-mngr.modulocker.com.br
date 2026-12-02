import { DataSource } from 'typeorm';
import { AppBffWppNotificationService } from 'src/common/services/delphi/app-bff/app-bff-wpp-notification.service';

/**
 * O aviso de encomenda por WhatsApp, na tela de perfil do app.
 *
 * ## O que precisa estar travado
 *
 * **Morador que nao existe aqui devolve `false`, e nao excecao.** O ews044 manda
 * a escrita para as duas plataformas, e quem so vive na nova faria esta falhar
 * sempre. Trocar por excecao derrubaria a tela de quem nao e do legado.
 *
 * **O campo e `int`, e nao booleano.** `NOTIFYWPP` guarda 1 ou 0; mandar `true`
 * para o driver grava o que ele achar que e verdadeiro, e a leitura compara com
 * `=== 1`.
 *
 * **A existencia se confere antes de gravar.** O `UPDATE` do legado nao acusa
 * linha ausente, entao sem o `SELECT` a tela diria que gravou o que nao gravou.
 */
describe('AppBffWppNotificationService', () => {
    const IDUSUARIO = 100001;

    let dataSource: { query: jest.Mock };
    let service: AppBffWppNotificationService;

    beforeEach(() => {
        dataSource = { query: jest.fn() };
        service = new AppBffWppNotificationService(dataSource as unknown as DataSource);
    });

    it('liga o aviso gravando 1 no NOTIFYWPP', async () => {
        dataSource.query
            .mockResolvedValueOnce([{ IDUSUARIO }])
            .mockResolvedValueOnce(undefined);

        await expect(service.save(IDUSUARIO, true)).resolves.toBe(true);

        const [sql, params] = dataSource.query.mock.calls[1];
        expect(sql).toContain('UPDATE MLUSUARIO');
        expect(sql).toContain('NOTIFYWPP');
        expect(params).toEqual([IDUSUARIO, 1]);
    });

    it('desliga o aviso gravando 0, e nao false', async () => {
        dataSource.query
            .mockResolvedValueOnce([{ IDUSUARIO }])
            .mockResolvedValueOnce(undefined);

        await expect(service.save(IDUSUARIO, false)).resolves.toBe(true);

        const [, params] = dataSource.query.mock.calls[1];
        expect(params).toEqual([IDUSUARIO, 0]);
    });

    it('morador que nao e do legado devolve false, e nao grava', async () => {
        dataSource.query.mockResolvedValueOnce([]);

        await expect(service.save(IDUSUARIO, true)).resolves.toBe(false);

        expect(dataSource.query).toHaveBeenCalledTimes(1);
    });
});
