import { DataSource } from 'typeorm';
import {
    AppBffUserRemoveService,
    UserRemoveRequestError,
} from 'src/common/services/delphi/app-bff/app-bff-user-remove.service';

/**
 * A remocao do vinculo com o modulocker, reproduzindo
 * `TClientUserNewDest.DeleteUserToMCM` (`Model.clientUser.pas:3122`).
 *
 * ## O que precisa estar travado
 *
 * **Remover marca, e nao apaga.** `STUSUARIO = 2` no vinculo; o cadastro do
 * morador continua. Quem apaga em cascata e a recusa de autorizacao, que e
 * outra rota — confundir as duas perde o historico do morador.
 *
 * **`IDUSUARIOREST` e o sindico, e nao o removido.** Foi o defeito corrigido
 * nos PRs 6546/6547/6548 para a aprovacao, e o mesmo campo aparece aqui.
 *
 * **A lista inteira numa so escrita.** O `IN` sobre `M.IDMCM` resolve os grupos
 * de todos os equipamentos de uma vez, como no original.
 */
describe('AppBffUserRemoveService', () => {

    const MORADOR = 900;
    const SINDICO = 77;

    let dataSource: { query: jest.Mock };
    let service: AppBffUserRemoveService;
    let executadas: { sql: string; params: unknown[] }[];

    const comBanco = (falhaNaFila = false) => {
        executadas = [];
        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('MLTASKTRAY') && falhaNaFila) throw new Error('fila fora');
                return undefined;
            }),
        };
        service = new AppBffUserRemoveService(dataSource as unknown as DataSource);
        return service;
    };

    const sqlDe = (trecho: string) => executadas.find((e) => e.sql.includes(trecho));

    it('marca o vinculo como removido, e nao o apaga', async () => {
        await comBanco().remove({ userId: String(MORADOR), mcmIds: [83899], requesterId: String(SINDICO) });

        const update = sqlDe('MLGRUPOUSUARIO_MLUSUARIO');

        expect(update?.sql).toContain('UPDATE GU');
        expect(update?.params).toEqual([MORADOR, 2, SINDICO, 2]);
        expect(executadas.some((e) => e.sql.includes('DELETE'))).toBe(false);
    });

    it('a lista de modulockers entra numa so escrita', async () => {
        await comBanco().remove({
            userId: String(MORADOR),
            mcmIds: [83899, 83900, 84001],
            requesterId: String(SINDICO),
        });

        const update = sqlDe('MLGRUPOUSUARIO_MLUSUARIO');

        expect(update?.sql).toContain('IN ( 83899, 83900, 84001 )');
        expect(executadas.filter((e) => e.sql.includes('MLGRUPOUSUARIO_MLUSUARIO')))
            .toHaveLength(1);
    });

    it('IDUSUARIOREST registra o sindico, e nao o removido', async () => {
        await comBanco().remove({ userId: String(MORADOR), mcmIds: [83899], requesterId: String(SINDICO) });

        expect(sqlDe('MLGRUPOUSUARIO_MLUSUARIO')?.params[2]).toBe(SINDICO);
    });

    it('sem sindico informado, o proprio morador responde pela linha', async () => {
        await comBanco().remove({ userId: String(MORADOR), mcmIds: [83899] });

        expect(sqlDe('MLGRUPOUSUARIO_MLUSUARIO')?.params[2]).toBe(MORADOR);
    });

    it('avisa o equipamento depois de gravar', async () => {
        await comBanco().remove({ userId: String(MORADOR), mcmIds: [83899] });

        const ordem = executadas.map((e) => e.sql);

        expect(ordem.findIndex((sql) => sql.includes('MLTASKTRAY')))
            .toBeGreaterThan(ordem.findIndex((sql) => sql.includes('MLGRUPOUSUARIO_MLUSUARIO')));
        expect(sqlDe('MLTASKTRAY')?.params.slice(0, 3)).toEqual([1, 0, MORADOR]);
    });

    it('fila fora do ar nao desfaz a remocao', async () => {
        await expect(comBanco(true).remove({ userId: String(MORADOR), mcmIds: [83899] }))
            .resolves.toBeDefined();
    });

    it('modulocker que nao e numero nao chega ao SQL', async () => {
        await comBanco().remove({
            userId: String(MORADOR),
            mcmIds: [83899, '83900; DROP TABLE MLUSUARIO' as unknown as number, 0],
        });

        expect(sqlDe('MLGRUPOUSUARIO_MLUSUARIO')?.sql).toContain('IN ( 83899 )');
    });

    it('morador ausente e recusa de negocio, antes de tocar no banco', async () => {
        const servico = comBanco();

        await expect(servico.remove({ userId: '', mcmIds: [83899] }))
            .rejects.toBeInstanceOf(UserRemoveRequestError);
        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('lista de modulockers vazia e recusa de negocio', async () => {
        const servico = comBanco();

        await expect(servico.remove({ userId: String(MORADOR), mcmIds: [] }))
            .rejects.toBeInstanceOf(UserRemoveRequestError);
        expect(dataSource.query).not.toHaveBeenCalled();
    });
});
