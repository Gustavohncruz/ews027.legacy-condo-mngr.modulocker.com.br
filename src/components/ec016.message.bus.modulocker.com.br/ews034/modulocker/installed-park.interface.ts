/**
 * Contrato do cmd ews034_modulockerInstalled: o ews034 (dono do cadastro de
 * condomínios) devolve os seriais com instalação ativa. É o recorte que define
 * quais modulockers são pesquisados pelo polling e contados nos KPIs do parque.
 *
 * Instalação ativa é o modulocker ativo, vinculado a um condomínio ativo e já
 * ativado (`condo.activated`) — a mesma condição que dispara o CONDO_ACTIVATED
 * no device.
 */
export interface InstalledParkResult {
    serials: string[];
    /**
     * Os mesmos equipamentos de `serials`, com os identificadores do cadastro.
     *
     * É o que deixa quem conhece o equipamento só pelo serial — o ews044, que
     * recebe do app o `IDMCM` e o `IDSITE` do legado — chegar ao modulocker e ao
     * condomínio desta plataforma sem outra chamada. Opcional porque veio
     * depois de `serials`: um ews034 anterior responde sem ele.
     */
    modulockers?: InstalledModulocker[];
    /**
     * Seriais dos modulockers inativados no cadastro. Não é o complemento de
     * `serials`: quem está fora da varredura ou em condomínio desativado fica
     * fora de `serials` sem estar aqui.
     *
     * Serve a quem tem lista própria de devices e só precisa tirar dela o que
     * foi inativado. Opcional porque veio depois: um ews034 anterior responde
     * sem ele.
     */
    inactiveSerials?: string[];
}

export interface InstalledModulocker {
    serialNumber: string;
    modulockerId: string;
    modulockerIdx: number;
    condoId: string;
}
