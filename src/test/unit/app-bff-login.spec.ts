import { DataSource } from 'typeorm';
import {
    AppBffLoginService,
    AppLoginDeniedError,
} from 'src/common/services/delphi/app-bff/app-bff-login.service';

/**
 * O `login_mobile` na base legada, reproduzindo o `Infra/Authentication.pas`.
 *
 * ## O que precisa estar travado
 *
 * **O header `newuser` troca a consulta inteira**, e não só um filtro: sem ele o
 * par é `GUID`/`IDUSUARIO`; com ele é `ADDTOKEN`/`TELEFONE`. Usar a consulta
 * errada não dá erro — dá "credencial inválida" para quem digitou certo.
 *
 * **A chave de dados rotaciona neste serviço, e é 64 hexadecimais corridos.** O
 * app faz `hex.decode` nela para montar a chave AES da senha de retirada; UUID
 * canônico, com hífen, quebra no parse do aparelho.
 */
describe('AppBffLoginService', () => {
    const IDUSUARIO = 100_001;
    const TELEFONE = '5511999990001';

    let executadas: { sql: string; parameters: unknown[] }[];

    beforeEach(() => {
        executadas = [];
    });

    function comUsuario(encontrado: boolean): AppBffLoginService {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[] = []) => {
                executadas.push({ sql, parameters });

                if (!sql.trim().startsWith('SELECT')) return [];

                return encontrado ? [{ IDUSUARIO, TELEFONE }] : [];
            }),
        } as unknown as DataSource;

        return new AppBffLoginService(dataSource);
    }

    it('autentica quem ja se cadastrou por GUID e IDUSUARIO', async () => {
        const resultado = await comUsuario(true).login({
            newUser: false,
            username: 'b'.repeat(64),
            password: String(IDUSUARIO),
        });

        expect(resultado).toEqual({ idUsuario: IDUSUARIO, phone: TELEFONE });
        expect(executadas[0].sql).toContain('IDUSUARIO = @0 AND GUID = @1');
    });

    it('autentica a instalacao nova por telefone e hash do codigo', async () => {
        const resultado = await comUsuario(true).login({
            newUser: true,
            username: 'c'.repeat(64),
            password: TELEFONE,
        });

        expect(resultado.idUsuario).toBe(IDUSUARIO);
        expect(executadas[0].sql).toContain('TELEFONE = @0 AND ADDTOKEN = @1');
    });

    it('recusa credencial que nao casa, sem dizer qual metade errou', async () => {
        await expect(comUsuario(false).login({
            newUser: false,
            username: 'd'.repeat(64),
            password: String(IDUSUARIO),
        })).rejects.toThrow(AppLoginDeniedError);
    });

    it('recusa credencial incompleta antes de ir ao banco', async () => {
        await expect(comUsuario(true).login({ newUser: false, username: '', password: '' }))
            .rejects.toThrow(AppLoginDeniedError);

        expect(executadas).toHaveLength(0);
    });

    it('renova a chave de dados em 64 hexadecimais corridos', async () => {
        const { guid } = await comUsuario(true).renewGuid(IDUSUARIO);

        expect(guid).toMatch(/^[0-9a-f]{64}$/);

        const update = executadas.find((q) => q.sql.includes('UPDATE MLUSUARIO'));

        expect(update.parameters).toEqual([guid, IDUSUARIO]);
    });

    it('nao renova chave de usuario inexistente', async () => {
        await expect(comUsuario(false).renewGuid(IDUSUARIO)).rejects.toThrow(AppLoginDeniedError);

        expect(executadas.some((q) => q.sql.includes('UPDATE'))).toBe(false);
    });

    it('sorteia chave diferente a cada renovacao', async () => {
        const service = comUsuario(true);

        const primeira = await service.renewGuid(IDUSUARIO);
        const segunda = await service.renewGuid(IDUSUARIO);

        expect(primeira.guid).not.toBe(segunda.guid);
    });
});
