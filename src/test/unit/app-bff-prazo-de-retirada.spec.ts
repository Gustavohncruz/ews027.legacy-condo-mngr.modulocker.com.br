import { prazoDeRetirada, roundData } from 'src/common/services/delphi/app-bff/prazo-de-retirada';

/**
 * O prazo de retirada como o Delphi: `DHVALIDITY` quando gravado, senao a soma
 * com a validade do modulocker, e sempre pelo `RoundData`.
 *
 * Caso real capturado no Delphi de dev (transacao 2523128): `DHVALIDITY`
 * `2026-10-01 15:31:14.450` sai `2026-10-01T16:00:00.000Z`.
 */
describe('prazo de retirada', () => {

    it('usa o DHVALIDITY gravado, arredondado, como o Delphi de dev respondeu', () => {
        expect(prazoDeRetirada('2026-10-01T15:31:14.450Z', '2026-09-29T15:31:14.450Z', 4320))
            .toBe('2026-10-01T16:00:00.000Z');
    });

    it('sem DHVALIDITY, soma a validade do modulocker a DHTRANSACAO', () => {
        expect(prazoDeRetirada(null, '2026-09-29T10:10:00.000Z', 60)).toBe('2026-09-29T11:30:00.000Z');
    });

    it('sem data nenhuma, sai vazio', () => {
        expect(prazoDeRetirada(null, null, 60)).toBe('');
    });

    describe('RoundData', () => {
        const r = (iso: string) => roundData(new Date(iso)).toISOString();

        it('minuto acima de 30 sobe a hora', () => expect(r('2026-09-29T10:31:00.000Z')).toBe('2026-09-29T11:00:00.000Z'));
        it('minuto entre 1 e 29 vira 30', () => expect(r('2026-09-29T10:01:59.999Z')).toBe('2026-09-29T10:30:00.000Z'));
        it('minuto 30 fica, sem os segundos', () => expect(r('2026-09-29T10:30:45.000Z')).toBe('2026-09-29T10:30:00.000Z'));
        it('minuto 0 fica, sem os segundos', () => expect(r('2026-09-29T10:00:45.000Z')).toBe('2026-09-29T10:00:00.000Z'));
        it('23:3x vira 23:59:59 do mesmo dia', () => expect(r('2026-09-29T23:45:00.000Z')).toBe('2026-09-29T23:59:59.000Z'));
    });
});
