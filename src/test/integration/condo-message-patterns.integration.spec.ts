import { PATTERN_METADATA } from '@nestjs/microservices/constants';
import { BusCondoController } from 'src/common/mb-controllers/condo/condo.controller';
import { MessageBusServicesName } from 'src/components/ec016.message.bus.modulocker.com.br/message-bus-services';

/**
 * T10 — o `@MessagePattern` duplicado do `condo.controller.ts`.
 *
 * ### Por que este spec não usa o harness MSSQL do T1
 *
 * O defeito **é metadado de decorator**, não comportamento de banco: dois
 * handlers declaravam `cmd: ews027_condoUpdate`, e no registro do Nest o
 * segundo sobrescreve o primeiro — o `handleEdit` ficava inalcançável. Subir
 * MSSQL para provar isso testaria o transporte, não o registro, e deixaria a
 * asserção central implícita.
 *
 * Ler o `PATTERN_METADATA` do protótipo prova a coisa exata que quebrou, e é o
 * mesmo método já usado no spec do T8 para o `set-app-only`.
 */

type Handler = (...args: any[]) => any;

const patternsOf = (handler: Handler): Record<string, any>[] => {
    const metadata = Reflect.getMetadata(PATTERN_METADATA, handler);

    return Array.isArray(metadata) ? metadata : [metadata].filter(Boolean);
};

/** Todos os handlers decorados do controller, com seus `cmd`. */
const registeredHandlers = (): { name: string; cmds: string[] }[] => {
    const prototype = BusCondoController.prototype as any;

    return Object.getOwnPropertyNames(prototype)
        .filter((name) => name !== 'constructor')
        .map((name) => ({
            name,
            cmds: patternsOf(prototype[name]).map((pattern) => pattern?.cmd),
        }))
        .filter((entry) => entry.cmds.length > 0 && entry.cmds[0] !== undefined);
};

describe('BusCondoController — patterns do message bus (T10)', () => {

    it('handleEdit responde ao ews027_condoUpdate', () => {
        const cmds = patternsOf(
            (BusCondoController.prototype as any).handleEdit,
        ).map((pattern) => pattern.cmd);

        expect(cmds).toContain(MessageBusServicesName.ews027_condoUpdate);
    });

    it('importCondo responde ao ews027_condoImport — era o duplicado', () => {
        const cmds = patternsOf(
            (BusCondoController.prototype as any).importCondo,
        ).map((pattern) => pattern.cmd);

        expect(cmds).toContain(MessageBusServicesName.ews027_condoImport);
        // A metade que importa: não pode ter sobrado no pattern do handleEdit.
        expect(cmds).not.toContain(MessageBusServicesName.ews027_condoUpdate);
    });

    /**
     * A asserção que impede a reincidência.
     *
     * O defeito não foi "alguém escolheu a constante errada" — foi "duas
     * declarações do mesmo `cmd` conviveram no arquivo sem ninguém notar,
     * porque o Nest não reclama: só sobrescreve". Qualquer handler novo que
     * repita um `cmd` existente quebra aqui.
     */
    it('nenhum cmd é declarado por dois handlers — o Nest sobrescreve em silêncio', () => {
        const handlers = registeredHandlers();
        const porCmd = new Map<string, string[]>();

        handlers.forEach(({ name, cmds }) => {
            cmds.forEach((cmd) => {
                porCmd.set(cmd, [...(porCmd.get(cmd) ?? []), name]);
            });
        });

        const duplicados = Array.from(porCmd.entries())
            .filter(([, names]) => names.length > 1)
            .map(([cmd, names]) => `${cmd} -> ${names.join(', ')}`);

        expect(duplicados).toEqual([]);
    });

    it('os 7 handlers do controller seguem registrados', () => {
        // Guarda contra a correção ter removido um pattern em vez de trocá-lo.
        const nomes = registeredHandlers().map((entry) => entry.name).sort();

        expect(nomes).toEqual(
            [
                'handleGetCondoInfo',
                'handleGetCondoSize',
                'handleUpdateCondo',
                'handleCreate',
                'DeleteCondo',
                'handleEdit',
                'importCondo',
            ].sort(),
        );
    });
});
