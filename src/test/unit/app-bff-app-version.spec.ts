import { DataSource } from 'typeorm';
import { AppBffAppVersionService } from 'src/common/services/delphi/app-bff/app-bff-app-version.service';
import { AppBffNotificationService } from 'src/common/services/delphi/app-bff/app-bff-notification.service';
import { AppBffAppPlatform } from 'src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface';

/**
 * A versão do app e o ack do push, reproduzindo o `TAppVersion.GetVersion`, o
 * `TAppUserVersion.UpdateVersion` e o `TpushNotification.UpdatePushNotification`
 * do Delphi.
 *
 * ## O que precisa estar travado
 *
 * As **chaves do `MLPARAME`** são texto livre e não existe integridade que as
 * proteja: errar `'ATUALIZACAO APP IOS REQUERIDA'` por um acento devolve
 * `updateRequired` sempre falso, e o portão de atualização obrigatória para de
 * funcionar sem erro nenhum.
 *
 * E a plataforma **não pode escolher a chave errada**: iOS lendo a versão do
 * Android manda o aparelho para uma atualização que não existe na loja dele.
 */
describe('AppBffAppVersionService', () => {

    let queries: { sql: string; parameters: unknown[] }[];

    beforeEach(() => { queries = []; });

    function comParametros(valores: Record<string, string>) {
        const dataSource = {
            query: jest.fn(async (sql: string, parameters: unknown[]) => {
                queries.push({ sql, parameters });

                if (!sql.includes('MLPARAME')) return [];

                const chave = String(parameters[0]);
                return chave in valores ? [{ VALOR: valores[chave] }] : [];
            }),
        } as unknown as DataSource;

        return new AppBffAppVersionService(dataSource);
    }

    it('le a versao do iOS pelas chaves do iOS', async () => {
        const service = comParametros({
            'VERSAO IOS': '141',
            'ATUALIZACAO APP IOS REQUERIDA': '1',
            'VERSAO ANDROID': '999',
        });

        const version = await service.readAppVersion({ platform: AppBffAppPlatform.Ios });

        expect(version).toEqual({ buildNumber: '141', updateRequired: true });
        expect(queries.map((q) => q.parameters[0]))
            .toEqual(['VERSAO IOS', 'ATUALIZACAO APP IOS REQUERIDA']);
    });

    it('le a versao do Android pelas chaves do Android', async () => {
        const service = comParametros({
            'VERSAO ANDROID': '87',
            'ATUALIZACAO APP ANDROID REQUERIDA': '0',
        });

        const version = await service.readAppVersion({ platform: AppBffAppPlatform.Android });

        expect(version).toEqual({ buildNumber: '87', updateRequired: false });
    });

    /**
     * Chave ausente não pode virar exceção: a tela de atualização abre no boot
     * do app, e derrubá-la impede o uso por um parâmetro não cadastrado.
     */
    it('devolve versao vazia quando a chave nao existe', async () => {
        const service = comParametros({});

        expect(await service.readAppVersion({ platform: AppBffAppPlatform.Ios }))
            .toEqual({ buildNumber: '', updateRequired: false });
    });

    it('grava a versao do aparelho no morador informado', async () => {
        const service = comParametros({});

        await service.saveUserVersion({ userId: '83714', version: '2.3.1' });

        const [gravacao] = queries;
        expect(gravacao.sql).toContain('UPDATE MLUSUARIO');
        expect(gravacao.parameters).toEqual([83714, '2.3.1', 2]);
    });
});

describe('AppBffNotificationService', () => {

    function comAfetadas(affected: number) {
        const dataSource = {
            query: jest.fn(async () => [{ affected }]),
        } as unknown as DataSource;

        return new AppBffNotificationService(dataSource);
    }

    it('diz que marcou quando a notificacao existe', async () => {
        expect(await comAfetadas(1).acknowledge({ notificationId: 'push-1' })).toBe(true);
    });

    /** `PUSHGUID` que não está na base: o Delphi responde 400, e o app ignora. */
    it('diz que nao marcou quando a notificacao nao existe', async () => {
        expect(await comAfetadas(0).acknowledge({ notificationId: 'push-1' })).toBe(false);
    });
});
