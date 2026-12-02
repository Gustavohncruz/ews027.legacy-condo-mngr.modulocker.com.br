/**
 * De-para entre as flags de box do sistema novo e o `MLBOX.IDPARAMETRO` do
 * Delphi.
 *
 * A codificação legada vive em `MLPARAMETRO`/`MLPARAMETRODETAIL` e está
 * transcrita na §1.6.6 da proposta de importação, lida **direto do banco**:
 *
 * | `IDPARAMETRO` | `DSPARAMETRO`                | CADEIRANTE | RESERVA_CADEIRANTE | TERMICO |
 * |---------------|------------------------------|------------|--------------------|---------|
 * | 1             | NORMAL                       | –          | –                  | 0       |
 * | 2             | TERMICO                      | –          | –                  | 1       |
 * | 7             | RESERVADO                    | **1**      | **1**              | –       |
 * | 8             | CADEIRANTE                   | **1**      | 0                  | –       |
 * | 9             | CADEIRANTE TÉRMICO           | **1**      | –                  | **1**   |
 * | 10            | CADEIRANTE RESERVA TÉRMICO   | **1**      | **1**              | **1**   |
 *
 * Ou seja, por flag:
 * - `isHandi`            → 7, 8, 9, 10
 * - `isRegularReservable`→ 7, 10   (`RESERVA_CADEIRANTE`)
 * - `isThermal`          → 2, 9, 10
 */
export enum BoxParametroId {
    DEFAULT = 1,
    THERMAL = 2,
    /** RESERVADO — cadeirante **e** reserva de cadeirante */
    REGULAR_RESERVABLE = 7,
    HANDI = 8,
    HANDI_THERMAL = 9,
    HANDI_THERMAL_REGULAR = 10
}

/**
 * Converte as flags do box (sentido **novo → legado**).
 *
 * ### O que estava errado antes
 *
 * 1. **`IDPARAMETRO = 7` estava invertido.** A condição era
 *    `!isHandi && !isThermal && isRegularReservable` — mas a tabela é explícita
 *    em que o 7 ("RESERVADO") tem `CADEIRANTE = 1`. Um box cadeirante reservado
 *    era classificado como não-cadeirante.
 *
 * 2. **`isRegularReservable` não chegava ao Delphi no caso que importa.** A
 *    combinação cadeirante + reservado + não-térmico não casava com nenhuma
 *    condição e caía no `DEFAULT = 1` (NORMAL) — perdendo **as duas** flags de
 *    acessibilidade. É o caso que o firmware recebe como
 *    `isHandi: true, exclusiveForHandi: true` (`boxes-sync.service.ts:35`), e
 *    que o legado passava a enxergar como box comum.
 *
 * ### A combinação que o legado não sabe representar
 *
 * `isRegularReservable` **sem** `isHandi` não tem `IDPARAMETRO`: em toda a
 * tabela, `RESERVA_CADEIRANTE = 1` só ocorre com `CADEIRANTE = 1` — reservar um
 * box para cadeirante pressupõe que ele seja de cadeirante. O sistema novo
 * permite esse estado; o legado, não.
 *
 * Aqui a reserva é tratada como implicando cadeirante, e não descartada: perder
 * a reserva em silêncio deixaria um box acessível disputável por qualquer
 * morador, enquanto marcá-lo como cadeirante é restritivo — erra para o lado
 * seguro. **É decisão de dado, não de código**, e está registrada no PR.
 */
export function determinarIdParametro(isThermal: boolean, isHandi: boolean, isRegularReservable: boolean): number {

    // A reserva pressupõe cadeirante na codificação legada (ver docblock).
    const cadeirante = isHandi || isRegularReservable;

    if (cadeirante) {
        if (isRegularReservable) {
            return isThermal
                ? BoxParametroId.HANDI_THERMAL_REGULAR   // 10
                : BoxParametroId.REGULAR_RESERVABLE;     // 7
        }

        return isThermal
            ? BoxParametroId.HANDI_THERMAL               // 9
            : BoxParametroId.HANDI;                      // 8
    }

    return isThermal
        ? BoxParametroId.THERMAL                         // 2
        : BoxParametroId.DEFAULT;                        // 1
}

/**
 * Sentido inverso (**legado → novo**), transcrito da mesma tabela.
 *
 * Existe para que a ida e volta seja verificável por teste, e para dar um
 * ponto único de verdade a quem precise decodificar `IDPARAMETRO` — hoje cada
 * consumidor reimplementaria a tabela por conta.
 *
 * `IDPARAMETRO` fora de `{1,2,3,7,8,9,10}` devolve tudo `false`; a proposta
 * (§5.4) trata esse caso como `BoxParametroUnknown`, um **Warning** para o
 * operador revisar, não um descarte silencioso.
 */
export function flagsDeIdParametro(idParametro: number): {
    isHandi: boolean;
    isRegularReservable: boolean;
    isThermal: boolean;
} {
    return {
        isHandi: [7, 8, 9, 10].includes(idParametro),
        isRegularReservable: [7, 10].includes(idParametro),
        isThermal: [2, 9, 10].includes(idParametro),
    };
}
