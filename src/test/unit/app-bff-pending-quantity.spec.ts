import { DataSource } from 'typeorm';
import { AppBffPendingQuantityService } from 'src/common/services/delphi/app-bff/app-bff-pending-quantity.service';

/**
 * A contagem de encomendas por instalacao, reproduzindo `GetQtdTransaction`
 * (`Model.Transaction.pas`).
 *
 * ## O que precisa estar travado
 *
 * **A lista sai por instalacao, e nao uma linha so.** O Delphi devolve
 * `TObjectList` com um item por `IDSITE`; o contrato do app foi transcrito como
 * objeto unico e a tela ficava sem as demais instalacoes.
 *
 * **So conta onde a pessoa administra.** `FLUSERADM = 1` com vinculo ativo —
 * sem isso a conta sairia tambem pelos condominios em que ela e apenas
 * moradora, e o numero na tela do sindico seria de outra pessoa.
 *
 * **Conta sempre os estados 7 e 8, qualquer que seja o status pedido.** E o que
 * o `origin/devel` do Delphi faz: o filtro pelo status do app esta comentado.
 *
 * **O `LEFT JOIN` mantem a instalacao sem encomenda na lista**, com zero, em vez
 * de some-la.
 */
describe('AppBffPendingQuantityService', () => {
    const IDUSUARIO = 83899;

    let dataSource: { query: jest.Mock };
    let service: AppBffPendingQuantityService;

    beforeEach(() => {
        dataSource = { query: jest.fn().mockResolvedValue([]) };
        service = new AppBffPendingQuantityService(dataSource as unknown as DataSource);
    });

    it('devolve uma linha por instalacao', async () => {
        dataSource.query.mockResolvedValueOnce([
            { IDSITE: 'site-a', QTD: 3 },
            { IDSITE: 'site-b', QTD: 0 },
        ]);

        await expect(service.read(IDUSUARIO)).resolves.toEqual([
            { siteId: 'site-a', quantity: 3 },
            { siteId: 'site-b', quantity: 0 },
        ]);
    });

    it('conta so onde a pessoa e administradora', async () => {
        await service.read(IDUSUARIO);

        const [sql, params] = dataSource.query.mock.calls[0];
        expect(sql).toContain('ISNULL(GU.FLUSERADM, 0) = 1');
        expect(sql).toContain('ISNULL(GU.STUSUARIO, 0) = 0');
        expect(params).toEqual([IDUSUARIO]);
    });

    it('conta sempre os estados 7 e 8', async () => {
        await service.read(IDUSUARIO);

        const [sql] = dataSource.query.mock.calls[0];
        expect(sql).toContain('IN ( 7, 8 )');
        expect(sql).not.toContain('@1');
    });

    it('instalacao sem encomenda fica na lista com zero', async () => {
        const [sql] = [(await service.read(IDUSUARIO), dataSource.query.mock.calls[0][0])];

        expect(sql).toContain('LEFT JOIN MLTRANSACAO');
    });

    it('sindico sem instalacao administrada devolve lista vazia', async () => {
        dataSource.query.mockResolvedValueOnce([]);

        await expect(service.read(IDUSUARIO)).resolves.toEqual([]);
    });
});
