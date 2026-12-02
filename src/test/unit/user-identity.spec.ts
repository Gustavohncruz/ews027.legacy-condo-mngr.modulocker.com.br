import { DataSource } from 'typeorm';
import {
    UserIdentityInvalidError,
    UserIdentityService,
} from 'src/common/services/delphi/user/user-identity.service';
import { MessageBusResponseCode } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface';

/**
 * A identidade do morador no legado, pelo telefone.
 *
 * ## O que precisa estar travado
 *
 * **Telefone que já tem cadastro não vira cadastro novo.** O `MLUSUARIO` do
 * legado é a pessoa, e duplicar a linha é duplicar o morador — com dois
 * `IDUSUARIO` para o mesmo aparelho, o app passa a ver metade das encomendas.
 *
 * **A escolha entre cadastros repetidos é a do Delphi.** Telefone repetido
 * acontece no legado, e o `SQL_CLIENTEUSERBYFONE` desempata pelo menor
 * `STUSUARIO` e, empatado, pelo `IDUSUARIO` mais recente. Sem essa ordem a
 * identidade pode cair num cadastro bloqueado.
 *
 * **O `UUIDUSUARIO` é o da plataforma que pediu.** É por ele que a gravação do
 * cadastro e o insert da encomenda localizam o morador do outro lado; com o
 * valor que o banco sorteia, nome e token não chegavam e a encomenda era
 * recusada. Sem uuid oferecido a coluna cai no default do banco, como sempre
 * foi — e nos dois casos a linha é relida depois do insert.
 */
describe('UserIdentityService', () => {

    const PHONE = '5511999990001';

    let executadas: { sql: string; parameters: unknown[] }[];
    let bus034: { accountByPhone: jest.Mock };

    beforeEach(() => {
        executadas = [];
        bus034 = { accountByPhone: jest.fn() };
    });

    function comBanco(respostas: (sql: string) => unknown[]): UserIdentityService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });
                return respostas(sql);
            }),
        } as unknown as DataSource;

        return new UserIdentityService(dataSource, bus034 as any);
    }

    /** O cadastro que já existe é reaproveitado. */
    it('devolve o IDUSUARIO do telefone que ja tem cadastro, sem inserir', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid-do-legado', GUID: 'a'.repeat(64) }] : [],
        );

        await expect(service.ensureByPhone({ phone: PHONE })).resolves.toEqual({
            idUsuario: 1731,
            uuidUsuario: 'uuid-do-legado',
            guid: 'a'.repeat(64),
            reused: true,
        });

        expect(executadas.some((query) => query.sql.includes('INSERT INTO MLUSUARIO'))).toBe(false);
    });

    it('a busca desempata como o Delphi: menor STUSUARIO, IDUSUARIO mais recente', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid', GUID: 'a'.repeat(64) }] : [],
        );

        await service.ensureByPhone({ phone: PHONE });

        const busca = executadas[0];

        expect(busca.sql).toContain('ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC');
        expect(busca.parameters).toEqual([PHONE, 0]);
    });

    /**
     * No legado o mesmo telefone tem uma linha por destinatario da conta da
     * plataforma nova, e a mais nova e a do ultimo destinatario sincronizado.
     * A conta que ja tem numero nao troca de numero por causa disso.
     */
    it('o empate e da linha que a conta da plataforma nova ja carrega', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 83796, UUIDUSUARIO: 'uuid-da-conta', GUID: 'a'.repeat(64) }] : [],
        );

        const resultado = await service.ensureByPhone({ phone: PHONE, idUsuario: 83796 });

        expect(executadas[0].parameters).toEqual([PHONE, 83796]);
        expect(resultado.idUsuario).toBe(83796);
    });

    /** Quem chama o ensureByPhone e o ews034: ele ja mandou o numero, nao ha o que perguntar de volta. */
    it('nao pergunta a plataforma nova', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid', GUID: 'a'.repeat(64) }] : [],
        );

        await service.ensureByPhone({ phone: PHONE });

        expect(bus034.accountByPhone).not.toHaveBeenCalled();
    });

    it('cria a linha quando o telefone ainda nao tem cadastro, e rele o uuid do banco', async () => {
        const service = comBanco((sql) => {
            if (sql.includes('SELECT TOP 1')) return [];
            if (sql.includes('INSERT INTO MLUSUARIO')) return [{ ID: 4242 }];
            return [{ UUIDUSUARIO: 'uuid-gerado-pelo-banco' }];
        });

        await expect(service.ensureByPhone({ phone: PHONE })).resolves.toEqual({
            idUsuario: 4242,
            uuidUsuario: 'uuid-gerado-pelo-banco',
            guid: '',
            reused: false,
        });
    });

    it('grava o uuid oferecido na linha que nasce agora', async () => {
        const daPlataforma = '2fde3e01-0091-4de0-9163-9045839f8c63';
        const service = comBanco((sql) => {
            if (sql.includes('SELECT TOP 1')) return [];
            if (sql.includes('INSERT INTO MLUSUARIO')) return [{ ID: 4242 }];
            return [{ UUIDUSUARIO: daPlataforma }];
        });

        const resultado = await service.ensureByPhone({ phone: PHONE, uuidUsuario: daPlataforma });

        const insert = executadas.find((query) => query.sql.includes('INSERT INTO MLUSUARIO'));

        expect(insert?.sql).toContain('UUIDUSUARIO');
        expect(insert?.parameters).toEqual([PHONE, daPlataforma]);
        expect(resultado.uuidUsuario).toBe(daPlataforma);
    });

    /**
     * A linha que ja existia no Delphi antes da plataforma nova nao troca de
     * identificador: reescrever isso e outra conversa.
     */
    it('nao troca o uuid da linha reaproveitada', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1')
                ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid-do-legado', GUID: 'a'.repeat(64) }]
                : [],
        );

        const resultado = await service.ensureByPhone({
            phone: PHONE,
            uuidUsuario: '2fde3e01-0091-4de0-9163-9045839f8c63',
        });

        expect(resultado.uuidUsuario).toBe('uuid-do-legado');
        expect(executadas.some((query) => query.sql.includes('SET UUIDUSUARIO'))).toBe(false);
    });

    /** O vinculo com modulocker e' outra conversa: a pessoa pode nao ter condominio aqui. */
    it('nao toca em grupo, endereco nem complemento', async () => {
        const service = comBanco((sql) => {
            if (sql.includes('SELECT TOP 1')) return [];
            if (sql.includes('INSERT INTO MLUSUARIO')) return [{ ID: 4242 }];
            return [{ UUIDUSUARIO: 'uuid' }];
        });

        await service.ensureByPhone({ phone: PHONE });

        const tocou = executadas.map((query) => query.sql).join(' ');

        expect(tocou).not.toContain('MLGRUPOUSUARIO');
        expect(tocou).not.toContain('MLENDERECO');
        expect(tocou).not.toContain('MLCOMPLEMENTO');
    });

    /**
     * A chave de dados cifra a senha de retirada. Com uma de cada lado, metade
     * da lista de encomendas sai indecifravel no aparelho.
     */
    describe('a chave de dados', () => {

        it('devolve a chave que o legado ja tem, e nao troca por outra', async () => {
            const doLegado = 'b'.repeat(64);
            const service = comBanco((sql) =>
                sql.includes('SELECT TOP 1')
                    ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid', GUID: doLegado }]
                    : [],
            );

            const resultado = await service.ensureByPhone({ phone: PHONE, guid: 'c'.repeat(64) });

            expect(resultado.guid).toBe(doLegado);
            expect(executadas.some((query) => query.sql.includes('SET GUID'))).toBe(false);
        });

        /** O morador que nasceu na plataforma nova chega com a chave dele pronta. */
        it('adota a chave oferecida quando a linha do legado nao tem nenhuma', async () => {
            const daPlataforma = 'c'.repeat(64);
            const service = comBanco((sql) => {
                if (sql.includes('SELECT TOP 1')) return [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid', GUID: null }];
                return [];
            });

            const resultado = await service.ensureByPhone({ phone: PHONE, guid: daPlataforma });

            expect(resultado.guid).toBe(daPlataforma);

            const escrita = executadas.find((query) => query.sql.includes('SET GUID'));

            expect(escrita?.parameters).toEqual([daPlataforma, 1731]);
            expect(escrita?.sql).toContain("GUID IS NULL OR GUID = ''");
        });

        it('sem chave dos dois lados, devolve vazio e nao escreve nada', async () => {
            const service = comBanco((sql) =>
                sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 1731, UUIDUSUARIO: 'uuid', GUID: '' }] : [],
            );

            const resultado = await service.ensureByPhone({ phone: PHONE });

            expect(resultado.guid).toBe('');
            expect(executadas.some((query) => query.sql.includes('SET GUID'))).toBe(false);
        });
    });

    it('o telefone entra so com digitos', async () => {
        const service = comBanco((sql) =>
            sql.includes('SELECT TOP 1') ? [{ IDUSUARIO: 1, UUIDUSUARIO: 'uuid', GUID: 'a'.repeat(64) }] : [],
        );

        await service.ensureByPhone({ phone: '+55 (11) 99999-0001' });

        expect(executadas[0].parameters).toEqual(['5511999990001', 0]);
    });

    it('telefone sem digito nenhum e recusado antes de ir ao banco', async () => {
        const service = comBanco(() => []);

        await expect(service.ensureByPhone({ phone: 'sem numero' }))
            .rejects.toBeInstanceOf(UserIdentityInvalidError);

        expect(executadas).toHaveLength(0);
    });

    describe('a conta do telefone na plataforma nova', () => {

        it('devolve o IDUSUARIO que a conta carrega', async () => {
            bus034.accountByPhone.mockResolvedValue({
                code: MessageBusResponseCode.Ok,
                payload: { residentId: 'conta', mlUsuarioIdx: 83796 },
            });

            await expect(comBanco(() => []).accountOwnerOf('+55 (11) 91270-7438')).resolves.toBe(83796);
            expect(bus034.accountByPhone).toHaveBeenCalledWith({ phone: '5511912707438' });
        });

        it('telefone sem conta la e 0: vale a regra do Delphi', async () => {
            bus034.accountByPhone.mockResolvedValue({ code: MessageBusResponseCode.NotFound });

            await expect(comBanco(() => []).accountOwnerOf(PHONE)).resolves.toBe(0);
        });

        it('conta que o legado ainda nao conhece e 0', async () => {
            bus034.accountByPhone.mockResolvedValue({ code: MessageBusResponseCode.Ok, payload: { residentId: 'conta' } });

            await expect(comBanco(() => []).accountOwnerOf(PHONE)).resolves.toBe(0);
        });

        /** O legado sempre funcionou sem a plataforma nova, e continua funcionando. */
        it('plataforma nova fora do ar e 0, sem derrubar a busca', async () => {
            bus034.accountByPhone.mockRejectedValue(new Error('timeout'));

            await expect(comBanco(() => []).accountOwnerOf(PHONE)).resolves.toBe(0);
        });

        it('telefone sem digito nao pergunta', async () => {
            await expect(comBanco(() => []).accountOwnerOf('sem numero')).resolves.toBe(0);
            expect(bus034.accountByPhone).not.toHaveBeenCalled();
        });
    });
});
