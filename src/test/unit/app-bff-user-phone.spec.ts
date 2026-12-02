import { DataSource } from 'typeorm';
import {
    AppBffUserPhoneService,
    AppUserPhoneRefusedError,
    AppUserPhoneUnknownError,
} from 'src/common/services/delphi/app-bff/app-bff-user-phone.service';

/**
 * A troca do telefone do destinatário, reproduzindo o `UpdateFoneAdmApp`.
 *
 * ## O que precisa estar travado
 *
 * **É só o `UPDATE`.** No Delphi a função inteira é um piso de dez dígitos e a
 * reescrita do `TELEFONE`. Nem código por SMS, nem `ADDTOKEN`: quem sorteia
 * código é o `UpdateFone`, que é a outra tela — a do próprio morador trocando de
 * número. Mexer em `ADDTOKEN` aqui queimaria um cadastro em andamento.
 *
 * **Morador que não existe é recusa, e não `UPDATE` silencioso.** O Delphi
 * grava direto e responde sucesso para `IDUSUARIO` inexistente; aqui a tela
 * mentiria para o síndico, que veria o número trocado e nada teria acontecido.
 * A recusa é `NotFound`, para o BFF seguir para a plataforma nova.
 *
 * **Número que já é de outro morador é recusado** (tarefa 3127), como a
 * plataforma nova recusa. Repetir o número que o morador já tem não é troca.
 */
describe('AppBffUserPhoneService', () => {
    const IDUSUARIO = 100_001;

    let executadas: { sql: string; parameters: unknown[] }[];

    beforeEach(() => {
        executadas = [];
    });

    function servico(existe = true, { atual = '5511900000000', ocupado = false } = {}): AppBffUserPhoneService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                if (sql.includes('SELECT IDUSUARIO, TELEFONE')) return existe ? [{ IDUSUARIO, TELEFONE: atual }] : [];

                if (sql.includes('WHERE TELEFONE = @0')) return ocupado ? [{ IDUSUARIO: 200_002 }] : [];

                return [];
            }),
        } as unknown as DataSource;

        return new AppBffUserPhoneService(dataSource);
    }

    const update = () => executadas.find((e) => e.sql.includes('UPDATE MLUSUARIO'));

    it('reescreve o telefone daquele IDUSUARIO', async () => {
        const service = servico();

        await expect(service.changePhone({ idUsuario: IDUSUARIO, phone: '5511963197188' }))
            .resolves.toEqual({ idUsuario: IDUSUARIO });

        expect(update()?.parameters).toEqual(['5511963197188', IDUSUARIO]);
    });

    it('guarda so os digitos do numero', async () => {
        const service = servico();

        await service.changePhone({ idUsuario: IDUSUARIO, phone: '+55 (11) 96319-7188' });

        expect(update()?.parameters[0]).toBe('5511963197188');
    });

    /** Queimar o `ADDTOKEN` aqui derrubaria um cadastro em andamento. */
    it('nao toca no codigo de ativacao', async () => {
        const service = servico();

        await service.changePhone({ idUsuario: IDUSUARIO, phone: '5511963197188' });

        expect(update()?.sql).not.toContain('ADDTOKEN');
        expect(update()?.sql).not.toContain('SMSTOKEN');
    });

    it('recusa numero curto sem escrever nada', async () => {
        const service = servico();

        await expect(service.changePhone({ idUsuario: IDUSUARIO, phone: '11963197' }))
            .rejects.toBeInstanceOf(AppUserPhoneRefusedError);
        expect(update()).toBeUndefined();
    });

    it('recusa morador inexistente sem escrever nada', async () => {
        const service = servico(false);

        await expect(service.changePhone({ idUsuario: IDUSUARIO, phone: '5511963197188' }))
            .rejects.toBeInstanceOf(AppUserPhoneUnknownError);
        expect(update()).toBeUndefined();
    });

    it('recusa o numero que ja e de outro morador sem escrever nada', async () => {
        const service = servico(true, { ocupado: true });

        await expect(service.changePhone({ idUsuario: IDUSUARIO, phone: '5511912707438' }))
            .rejects.toThrow(new AppUserPhoneRefusedError('Telefone ja e de outro morador'));
        expect(update()).toBeUndefined();
    });

    it('confere o numero contra os outros moradores com nome, como a ativacao', async () => {
        const service = servico();

        await service.changePhone({ idUsuario: IDUSUARIO, phone: '5511912707438' });

        const busca = executadas.find((e) => e.sql.includes('WHERE TELEFONE = @0'));
        expect(busca?.sql).toContain('IDUSUARIO <> @1');
        expect(busca?.sql).toContain('NMUSUARIO IS NOT NULL');
        expect(busca?.parameters).toEqual(['5511912707438', IDUSUARIO]);
    });

    it('o mesmo numero que o morador ja tem nao e conferido', async () => {
        const service = servico(true, { atual: '5511912707438', ocupado: true });

        await expect(service.changePhone({ idUsuario: IDUSUARIO, phone: '5511912707438' }))
            .resolves.toEqual({ idUsuario: IDUSUARIO });
    });

    it('recusa pedido sem usuario', async () => {
        const service = servico();

        await expect(service.changePhone({ idUsuario: 0, phone: '5511963197188' }))
            .rejects.toBeInstanceOf(AppUserPhoneRefusedError);
        expect(update()).toBeUndefined();
    });
});
