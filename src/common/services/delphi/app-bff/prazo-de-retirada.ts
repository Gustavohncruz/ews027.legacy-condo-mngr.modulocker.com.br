/**
 * O prazo de retirada que o app mostra (`experieIn`), como o Delphi calcula nas
 * cinco listas de entrega (`Model.Transaction.pas`): `DHVALIDITY` quando esta
 * gravado, senao `DHTRANSACAO` mais `CAHTAVALIDITYMIN` minutos, e o resultado
 * passa por `RoundData` (`utils/Funcoes_64.pas`).
 *
 * O Delphi formata os digitos do banco com `Z` no fim, sem conversao de fuso; a
 * leitura aqui trata o valor como UTC, que da os mesmos digitos.
 */
export function prazoDeRetirada(
    dhValidity: unknown,
    dhTransacao: unknown,
    validityMinutes: number,
): string {

    const gravado = dhValidity ? new Date(dhValidity as string) : undefined;

    if (gravado && gravado.getTime() > 0) return roundData(gravado).toISOString();

    if (!dhTransacao) return '';

    const somado = new Date(dhTransacao as string);
    somado.setUTCMinutes(somado.getUTCMinutes() + validityMinutes);

    return roundData(somado).toISOString();
}

/**
 * `RoundData` do Delphi: minuto acima de 30 sobe a hora; entre 1 e 29 vira 30;
 * 0 e 30 ficam. Segundos e milissegundos zeram. A hora 24 vira 23:59:59 do
 * mesmo dia, e nao meia-noite do seguinte.
 */
export function roundData(data: Date): Date {

    let hora = data.getUTCHours();
    let minuto = data.getUTCMinutes();
    let segundo = 0;

    if (minuto > 30) {
        hora += 1;
        minuto = 0;
    } else if (minuto > 0 && minuto < 30) {
        minuto = 30;
    }

    if (hora === 24) {
        hora = 23;
        minuto = 59;
        segundo = 59;
    }

    const arredondado = new Date(data.getTime());
    arredondado.setUTCHours(hora, minuto, segundo, 0);

    return arredondado;
}
