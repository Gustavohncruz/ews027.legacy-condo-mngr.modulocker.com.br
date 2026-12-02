import {
    BoxParametroId,
    determinarIdParametro,
    flagsDeIdParametro,
} from 'src/common/helper/box.helper';

/**
 * T16 — a tabela-verdade da §1.6.6, coberta inteira.
 *
 * ### Por que não usa o harness MSSQL do T1
 *
 * `determinarIdParametro` é função pura: recebe três booleanos, devolve um
 * número. Não toca banco. Subir MSSQL provaria que o Delphi aceita o valor,
 * não que o valor está certo — e o defeito é justamente o valor.
 *
 * ### A fonte
 *
 * Os casos abaixo são transcrição direta da §1.6.6, que por sua vez foi lida do
 * banco (`MLPARAMETRO`/`MLPARAMETRODETAIL`). **Nenhum caso foi derivado por
 * raciocínio** — a task é explícita quanto a isso, porque foi raciocinar sobre
 * a tabela que produziu o bug original.
 */

/** `[idParametro, isHandi, isRegularReservable, isThermal, rótulo legado]` */
const TABELA_VERDADE: [number, boolean, boolean, boolean, string][] = [
    [1, false, false, false, 'NORMAL'],
    [2, false, false, true, 'TERMICO'],
    [7, true, true, false, 'RESERVADO'],
    [8, true, false, false, 'CADEIRANTE'],
    [9, true, false, true, 'CADEIRANTE TÉRMICO'],
    [10, true, true, true, 'CADEIRANTE RESERVA TÉRMICO'],
];

describe('determinarIdParametro — tabela-verdade da §1.6.6', () => {

    it.each(TABELA_VERDADE)(
        'IDPARAMETRO %i (%s) ← handi=%s reservado=%s termico=%s',
        (id, isHandi, isRegularReservable, isThermal) => {
            expect(determinarIdParametro(isThermal, isHandi, isRegularReservable)).toBe(id);
        },
    );

    /**
     * O primeiro dos dois defeitos: a condição do 7 exigia `!isHandi`, mas a
     * tabela diz `CADEIRANTE = 1`. Um box cadeirante reservado era classificado
     * como box comum reservado.
     */
    it('IDPARAMETRO 7 exige cadeirante — era o caso invertido', () => {
        expect(determinarIdParametro(false, true, true)).toBe(BoxParametroId.REGULAR_RESERVABLE);

        const { isHandi, isRegularReservable } = flagsDeIdParametro(7);
        expect(isHandi).toBe(true);
        expect(isRegularReservable).toBe(true);
    });

    /**
     * O segundo defeito, e o mais caro: cadeirante + reservado + não-térmico
     * não casava com nenhuma condição e caía no DEFAULT = 1 (NORMAL). As duas
     * flags de acessibilidade se perdiam — o box virava comum aos olhos do
     * legado.
     */
    it('cadeirante + reservado NÃO cai em NORMAL — era o que se perdia', () => {
        const id = determinarIdParametro(false, true, true);

        expect(id).not.toBe(BoxParametroId.DEFAULT);
        expect(flagsDeIdParametro(id).isRegularReservable).toBe(true);
    });

    it('isRegularReservable chega ao Delphi em todas as combinações que o legado representa', () => {
        // Se alguma combinação reservada devolvesse um id sem RESERVA_CADEIRANTE,
        // a flag morreria na tradução — que é exatamente o defeito 2.
        [
            determinarIdParametro(false, true, true),
            determinarIdParametro(true, true, true),
        ].forEach((id) => {
            expect(flagsDeIdParametro(id).isRegularReservable).toBe(true);
        });
    });
});

describe('ida e volta — flags → IDPARAMETRO → flags', () => {

    it.each(TABELA_VERDADE)(
        'IDPARAMETRO %i (%s) sobrevive ao ciclo completo',
        (id, isHandi, isRegularReservable, isThermal) => {
            const ida = determinarIdParametro(isThermal, isHandi, isRegularReservable);
            const volta = flagsDeIdParametro(ida);

            expect(ida).toBe(id);
            expect(volta).toEqual({ isHandi, isRegularReservable, isThermal });
        },
    );

    it('todos os ids de {1,2,7,8,9,10} são idempotentes', () => {
        [1, 2, 7, 8, 9, 10].forEach((id) => {
            const flags = flagsDeIdParametro(id);
            const reconstruido = determinarIdParametro(
                flags.isThermal,
                flags.isHandi,
                flags.isRegularReservable,
            );

            expect(reconstruido).toBe(id);
        });
    });
});

describe('bordas', () => {

    /**
     * O legado **não sabe representar** reserva sem cadeirante: em toda a
     * tabela, `RESERVA_CADEIRANTE = 1` só ocorre com `CADEIRANTE = 1`.
     *
     * A escolha aqui é errar para o lado restritivo — tratar a reserva como
     * implicando cadeirante — em vez de descartar a flag. Perder a reserva em
     * silêncio deixaria um box acessível disputável por qualquer morador.
     *
     * **É decisão de dado, e está registrada no PR.** Este teste existe para
     * que a escolha seja explícita: se o dono do produto decidir o contrário, é
     * aqui que a mudança aparece.
     */
    it('reserva sem cadeirante é promovida a cadeirante — combinação que o legado não expressa', () => {
        expect(determinarIdParametro(false, false, true)).toBe(BoxParametroId.REGULAR_RESERVABLE);
        expect(determinarIdParametro(true, false, true)).toBe(BoxParametroId.HANDI_THERMAL_REGULAR);
    });

    it('IDPARAMETRO desconhecido devolve tudo false — vira BoxParametroUnknown (§5.4)', () => {
        [0, 3, 4, 5, 6, 11, 99].forEach((id) => {
            expect(flagsDeIdParametro(id)).toEqual({
                isHandi: false,
                isRegularReservable: false,
                isThermal: false,
            });
        });
    });

    it('o caso de QA — 269 boxes em IDPARAMETRO 1 — segue mapeando para tudo false', () => {
        expect(determinarIdParametro(false, false, false)).toBe(BoxParametroId.DEFAULT);
        expect(flagsDeIdParametro(1)).toEqual({
            isHandi: false,
            isRegularReservable: false,
            isThermal: false,
        });
    });
});
