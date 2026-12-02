import { DataSource } from 'typeorm';
import {
    AppBffUserBlockService,
    UserBlockAdminError,
} from 'src/common/services/delphi/app-bff/app-bff-user-block.service';

/**
 * O bloqueio do morador, reproduzindo `TclientUserApp.BlockUser` e
 * `.UnBlockUser` (`Model.clientUser.pas:4807` e `:4842`).
 *
 * ## O que precisa estar travado
 *
 * **O campo e o `IDSTAPP`.** E o que o app le como `APPSTATUS`. A primeira
 * versao deste servico escrevia `MLUSUARIO.STUSUARIO`, que e o eixo da
 * existencia da conta — a tela nao via bloqueio nenhum e o desbloqueio nao
 * surtia efeito. Foi o defeito reportado pelo time do app.
 *
 * **O `GUID` sai no bloqueio e volta novo no desbloqueio.** Sem apagar a chave
 * o aparelho segue decifrando o que ja tinha em maos.
 *
 * **O vinculo com o modulocker acompanha**, e `STUSUARIO = 2` — removido — nao
 * e tocado: quem ja tinha saido do predio nao volta por um desbloqueio.
 *
 * **`IDSTAPP` do desbloqueio e 1 ou 2, decidido pelo `TOKEN`.** Fixar 2
 * deixaria entrar quem nunca ativou o cadastro.
 */
describe('AppBffUserBlockService', () => {

    const MORADOR = 900;
    const SINDICO = 77;

    let dataSource: { query: jest.Mock };
    let service: AppBffUserBlockService;
    let executadas: { sql: string; params: unknown[] }[];

    const comBanco = (existe = true, ehAdm = true) => {
        executadas = [];
        dataSource = {
            query: jest.fn(async (sql: string, params: unknown[] = []) => {
                executadas.push({ sql, params });
                if (sql.includes('FLUSERADM')) return ehAdm ? [{ IDUSUARIO: SINDICO }] : [];
                if (sql.includes('SELECT IDUSUARIO FROM MLUSUARIO')) {
                    return existe ? [{ IDUSUARIO: MORADOR }] : [];
                }
                return undefined;
            }),
        };
        service = new AppBffUserBlockService(dataSource as unknown as DataSource);
        return service;
    };

    const sqlDe = (trecho: string) => executadas.find((e) => e.sql.includes(trecho));

    /** A conferencia do administrador tambem cita a tabela de vinculo. */
    const updateDoVinculo = () => executadas.find(
        (e) => e.sql.includes('UPDATE MLGRUPOUSUARIO_MLUSUARIO'),
    );

    describe('bloquear', () => {

        it('grava IDSTAPP 3, e nao o STUSUARIO da conta', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            const update = executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'));

            expect(update?.sql).toContain('IDSTAPP = @1');
            expect(update?.params[1]).toBe(3);
            expect(update?.sql).not.toContain('SET STUSUARIO');
        });

        it('apaga o GUID: sem a chave o aparelho para', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            expect(executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'))?.sql)
                .toContain('GUID = NULL');
        });

        it('suspende o vinculo, menos o que ja fora removido', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            const vinculo = updateDoVinculo();

            expect(vinculo?.sql).toContain('STUSUARIO <> @4');
            expect(vinculo?.params).toEqual([MORADOR, 3, SINDICO, 2, 2]);
        });

        /** `UpdateGroupUserString` do `BlockUser` (`Model.clientUser.pas:5202`). */
        it('tira a gestao do vinculo: FLUSERADM 0', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            expect(updateDoVinculo()?.sql).toMatch(/SET FLUSERADM = 0, STUSUARIO = @1/);
        });

        it('desbloquear nao devolve a gestao', async () => {
            await comBanco().save(MORADOR, false, String(SINDICO));

            expect(updateDoVinculo()?.sql).not.toContain('FLUSERADM');
        });

        it('IDUSUARIOREST registra o sindico, e nao o bloqueado', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            expect(executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'))?.params[2])
                .toBe(SINDICO);
        });

        it('avisa o equipamento', async () => {
            await comBanco().save(MORADOR, true, String(SINDICO));

            expect(sqlDe('MLTASKTRAY')?.params.slice(0, 3)).toEqual([1, 0, MORADOR]);
        });
    });

    describe('desbloquear', () => {

        it('IDSTAPP sai do TOKEN: 2 para quem ativou, 1 para quem nao', async () => {
            await comBanco().save(MORADOR, false, String(SINDICO));

            expect(executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'))?.sql)
                .toContain("CASE WHEN LEN(ISNULL(TOKEN, 'INTEGRADOR')) > 20 THEN 2 ELSE 1 END");
        });

        it('emite um GUID novo, que e o que faz o app refazer o login', async () => {
            await comBanco().save(MORADOR, false, String(SINDICO));

            const guid = executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'))?.params[1];

            expect(String(guid)).toMatch(/^[0-9A-F]{8}-[0-9A-F]{4}-/);
        });

        it('solta so o vinculo que o bloqueio suspendeu', async () => {
            await comBanco().save(MORADOR, false, String(SINDICO));

            const vinculo = updateDoVinculo();

            expect(vinculo?.sql).toContain('STUSUARIO = @4');
            expect(vinculo?.params).toEqual([MORADOR, 0, SINDICO, 2, 3]);
        });

        it('quem nao administra nada nao desbloqueia', async () => {
            const servico = comBanco(true, false);

            await expect(servico.save(MORADOR, false, String(SINDICO)))
                .rejects.toBeInstanceOf(UserBlockAdminError);
            expect(executadas.some((e) => e.sql.includes('UPDATE MLUSUARIO'))).toBe(false);
        });

        it('sindico ja conferido pelo ews044 na outra plataforma desbloqueia', async () => {
            const servico = comBanco(true, false);

            await servico.save(MORADOR, false, String(SINDICO), true);

            expect(executadas.some((e) => e.sql.includes('FLUSERADM'))).toBe(false);
            expect(updateDoVinculo()?.params).toEqual([MORADOR, 0, SINDICO, 2, 3]);
        });

        it('bloquear nao passa por essa conferencia', async () => {
            await comBanco(true, false).save(MORADOR, true, String(SINDICO));

            expect(executadas.some((e) => e.sql.includes('UPDATE MLUSUARIO'))).toBe(true);
        });
    });

    it('isActiveManager responde a conferencia sem gravar nada', async () => {
        await expect(comBanco(true, true).isActiveManager(SINDICO)).resolves.toBe(true);
        await expect(comBanco(true, false).isActiveManager(SINDICO)).resolves.toBe(false);
        expect(executadas.some((e) => e.sql.includes('UPDATE'))).toBe(false);
    });

    it('morador que nao existe no legado nao e erro', async () => {
        const gravado = await comBanco(false).save(MORADOR, true, String(SINDICO));

        expect(gravado).toBe(false);
        expect(executadas.some((e) => e.sql.includes('UPDATE'))).toBe(false);
    });
});
