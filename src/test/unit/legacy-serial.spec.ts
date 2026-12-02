import { calcularSerial } from 'src/common/helper/legacy-serial.helper';

/**
 * O `CalcularSerial` do MCMManut, travado contra um número de série gravado
 * por ele: o do IDMCM 1527, gerado em 21/08/2026 às 11:20 de Brasília.
 */
describe('Número de série do legado', () => {

    it('reproduz o serial e a etiqueta do MCMManut', () => {

        expect(calcularSerial(1527, new Date('2026-08-21T14:20:59Z'))).toEqual({
            serial: '0D516A010405F7',
            etiqueta: '034912400A001527',
        });
    });

    it('o IDMCM fica nos 18 bits de baixo', () => {

        const { serial } = calcularSerial(203051, new Date('2030-01-01T03:00:00Z'));

        expect(parseInt(serial, 16) % 2 ** 18).toBe(203051);
    });
});
