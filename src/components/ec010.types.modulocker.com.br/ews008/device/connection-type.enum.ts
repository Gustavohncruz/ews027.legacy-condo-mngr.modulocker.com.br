/**
 * Meio de conexão pelo qual o Modulocker fala com a plataforma.
 *
 * `Modem`/`MobileNetwork` são os que consomem chip: quando o device está em um
 * desses, o `simcardNumber` (ICCID) aponta para o chip cujo consumo é
 * monitorado via V.eye. `Ethernet`/`Wifi` não têm chip associado.
 */
export enum ConnectionType {
    Ethernet = 'Ethernet',
    Wifi = 'Wifi',
    Modem = 'Modem',
    MobileNetwork = 'MobileNetwork',
}
