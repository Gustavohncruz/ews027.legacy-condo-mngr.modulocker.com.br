import { DataSource } from 'typeorm';
import { AppBffManagerAccessService } from 'src/common/services/delphi/app-bff/app-bff-manager-access.service';

/**
 * A leitura da `MLUSUARIOADMACESSO`.
 *
 * ## O que precisa estar travado
 *
 * **O caminho ate o modulocker.** A tabela guarda `IDGRUPOUSUARIO`, e nao
 * `IDMCM`: se o join pela unidade logica sair da consulta, ela volta a devolver
 * linhas sem modulocker nenhum e o app perde a lista inteira, sem erro.
 *
 * **As sete linhas atravessam.** O legado grava uma por dia da semana, e a
 * escolha do dia e do ews044. Recortar aqui — por dia ou por hora — tiraria do
 * BFF a unica informacao que permite dizer "e sindico, mas nao agora".
 *
 * **Fuso ausente nao apaga o modulocker.** O `GMT` entra por `LEFT JOIN`
 * porque modulocker sem cidade cadastrada existe no legado.
 */
describe('AppBffManagerAccessService', () => {

    const IDUSUARIO = 100_001;
    const IDMCM = 77;

    let executadas: { sql: string; parameters: unknown[] }[];

    beforeEach(() => { executadas = []; });

    function servico(rows: Record<string, unknown>[] = []): AppBffManagerAccessService {

        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });
                return rows;
            }),
        } as unknown as DataSource;

        return new AppBffManagerAccessService(dataSource);
    }

    const linha = (over: Record<string, unknown> = {}) => ({
        IDUSUARIO,
        IDMCM,
        DIASEMANA: '2',
        INICIO: '08:00',
        FIM: '18:00',
        GMT: -3,
        ...over,
    });

    const consulta = () => executadas[0]?.sql ?? '';

    it('resolve o modulocker pela unidade logica do grupo', async () => {

        await servico([linha()]).read({ idUsuario: IDUSUARIO });

        expect(consulta()).toContain('MLUSUARIOADMACESSO');
        expect(consulta()).toContain('GRUS.IDGRUPOUSUARIO = A.IDGRUPOUSUARIO');
        expect(consulta()).toContain('GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA');
        expect(consulta()).toContain('UL.IDMODULE = MD.IDMODULE');
        expect(consulta()).toContain('MD.IDMCM = MCM.IDMCM');
        expect(executadas[0].parameters).toEqual([IDUSUARIO]);
    });

    it('devolve a linha com o modulocker e o fuso', async () => {

        await expect(servico([linha()]).read({ idUsuario: IDUSUARIO })).resolves.toEqual([
            {
                idUsuario: IDUSUARIO,
                idMcm: IDMCM,
                weekday: 2,
                start: '08:00',
                end: '18:00',
                gmt: -3,
            },
        ]);
    });

    it('nao recorta por dia da semana: as sete linhas atravessam', async () => {

        const semana = [1, 2, 3, 4, 5, 6, 7].map((dia) => linha({ DIASEMANA: String(dia) }));

        const acessos = await servico(semana).read({ idUsuario: IDUSUARIO });

        expect(acessos.map((a) => a.weekday)).toEqual([1, 2, 3, 4, 5, 6, 7]);
        expect(consulta()).not.toContain('DATEPART');
    });

    it('mantem o modulocker sem fuso cadastrado, com GMT zero', async () => {

        const [acesso] = await servico([linha({ GMT: null })]).read({ idUsuario: IDUSUARIO });

        expect(acesso.gmt).toBe(0);
        expect(acesso.idMcm).toBe(IDMCM);
        expect(consulta()).toContain('LEFT JOIN MLFUSOHORARIO');
    });

    it('usuario sem acesso de gestao e lista vazia', async () => {

        await expect(servico([]).read({ idUsuario: IDUSUARIO })).resolves.toEqual([]);
    });

    it('nao consulta o banco sem IDUSUARIO', async () => {

        await expect(servico([linha()]).read({ idUsuario: undefined as never })).resolves.toEqual([]);
        expect(executadas).toHaveLength(0);
    });
});
