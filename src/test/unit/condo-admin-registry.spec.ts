import { HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { CondoAdminRegistryController } from 'src/common/controllers/condo-admin-registry/condo-admin-registry.controller';
import {
    RegistryCatalogNotFoundError,
    RegistryCatalogService,
} from 'src/common/services/delphi/condo-admin-registry/registry-catalog.service';
import { RegistryQueryService } from 'src/common/services/delphi/condo-admin-registry/registry-query.service';
import {
    RegistryConflictError,
    RegistryRefusedError,
} from 'src/common/services/delphi/condo-admin-registry/registry-command.service';
import { USER_PROFILES_KEY } from 'src/components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator';
import { AccountTypesNames } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';

/**
 * A leitura do cadastro legado.
 *
 * ## O que precisa estar travado
 *
 * **Só o backoffice alcança.** É a ferramenta que substitui o MCMManut, e não
 * tem recorte de condomínio.
 *
 * **Catálogo e modulocker que não existem respondem 404**, sem ir ao banco
 * quando o pedido já é inválido.
 */
describe('Cadastro do legado: leitura', () => {

    let dataSource: { query: jest.Mock };
    let controller: CondoAdminRegistryController;

    beforeEach(() => {

        dataSource = { query: jest.fn(async () => []) };

        controller = new CondoAdminRegistryController(
            new RegistryCatalogService(dataSource as unknown as DataSource),
            new RegistryQueryService(dataSource as unknown as DataSource),
            {} as never,
            {} as never,
        );
    });

    it('todas as rotas são só do backoffice', () => {

        const reflector = new Reflector();
        const rotas = Object.getOwnPropertyNames(CondoAdminRegistryController.prototype)
            .filter((name) => name.startsWith('handle'));

        expect(rotas.length).toBeGreaterThan(10);

        for (const rota of rotas)
            expect(reflector.get(USER_PROFILES_KEY, CondoAdminRegistryController.prototype[rota]))
                .toEqual([AccountTypesNames.backoffice]);
    });

    it('catálogo que não existe é 404, sem ir ao banco', async () => {

        await expect(new RegistryCatalogService(dataSource as unknown as DataSource).read('senhas'))
            .rejects.toBeInstanceOf(RegistryCatalogNotFoundError);
        await expect(controller.handleCatalog('senhas')).rejects.toEqual(expect.objectContaining({ status: 404 }));
        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('as listas fixas da ficha vêm do form, sem banco', async () => {

        expect(await controller.handleCatalog('siren-modes')).toEqual([
            { id: 0, name: 'DESLIGADA' },
            { id: 1, name: 'CONTINUO' },
            { id: 16, name: 'INTERMITENTE' },
        ]);
        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('modulocker com id malformado é 404, sem ir ao banco', async () => {

        const erro = await controller.handleDetails('nao-e-uuid').catch((error) => error);

        expect(erro).toBeInstanceOf(HttpException);
        expect(erro.getStatus()).toBe(404);
        expect(dataSource.query).not.toHaveBeenCalled();
    });

    it('conflito é 409 e recusa é 422', async () => {

        const comConflito = new CondoAdminRegistryController(
            {} as never,
            { find: jest.fn() } as never,
            { updateModulocker: jest.fn(async () => { throw new RegistryConflictError('site de outro'); }),
              updateOwner: jest.fn(async () => { throw new RegistryRefusedError('cnpj'); }) } as never,
            {} as never,
        );

        await expect(comConflito.handleUpdate('id', { site: 'X' })).rejects.toEqual(expect.objectContaining({ status: 409 }));
        await expect(comConflito.handleOwner('id', { cnpj: 'x' })).rejects.toEqual(expect.objectContaining({ status: 422 }));
    });

    it('a pesquisa por número usa o IDMCM e o texto entra por parâmetro', async () => {

        dataSource.query.mockResolvedValueOnce([]);

        await controller.handleSearch("1139' OR 1=1 --", '0', '500');
        const [sqlLivre, paramsLivre] = dataSource.query.mock.calls[0];

        expect(sqlLivre).not.toContain('M.IDMCM =');
        expect(paramsLivre).toEqual([0, 100, "%1139' OR 1=1 --%"]);

        await controller.handleSearch('1139', undefined, undefined);
        const [sqlNumero] = dataSource.query.mock.calls[1];

        expect(sqlNumero).toContain('M.IDMCM = 1139 OR');
    });

    it('modulocker sem IP é 422 nos comandos, e envio que não existe é 404', async () => {

        const semIp = new CondoAdminRegistryController(
            {} as never,
            {} as never,
            {} as never,
            { normalizeBox: jest.fn(async () => { throw new RegistryRefusedError('Modulocker sem IP'); }),
              sendConfig: jest.fn(async () => { throw new RegistryRefusedError('Modulocker sem IP'); }),
              sendStatus: jest.fn() } as never,
        );

        await expect(semIp.handleNormalizeBox('id', 2)).rejects.toEqual(expect.objectContaining({ status: 422 }));
        await expect(semIp.handleSendReset('id')).rejects.toEqual(expect.objectContaining({ status: 422 }));
        await expect(semIp.handleSendStatus('id', 'senhas')).rejects.toEqual(expect.objectContaining({ status: 404 }));
    });
});
