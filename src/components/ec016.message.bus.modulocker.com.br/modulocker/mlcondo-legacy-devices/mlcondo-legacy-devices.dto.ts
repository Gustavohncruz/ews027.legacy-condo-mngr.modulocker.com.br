import { IsNotEmpty, IsNumber, IsOptional, IsUUID } from "class-validator";

export interface IRequestLegacyDevices {
    limit: number,
    offset:number,
    /** restringe a página aos modulockers com instalação ativa no ews034 */
    installedOnly?: boolean
}
/**
 * Página do cadastro legado com o total junto, no mesmo envelope que as
 * listagens HTTP da casa usam (`QueryFormaterInterface`).
 *
 * Quem varre o parque pede um bloco, lê `info.total` e continua enquanto
 * `offset + size < total`. Antes o total vinha de uma chamada separada, com
 * predicado próprio, e bastava um divergir do outro para páginas do fim se
 * perderem em silêncio.
 */
export interface ILegacyDevicesPage {
    info: {
        /** total que satisfaz o mesmo predicado da página */
        total: number;
        /** quantos itens vieram nesta página */
        size: number;
        /** ecoa o pedido */
        offset: number;
        /** ecoa o pedido */
        limit: number;
    };
    data: IMlLegacyDevice[];
}

export interface IRequestLegacyDetails {
    devices: string[];
    limit: number;
    offset: number;
}

export interface IRequestLegacyDeviceById {
    id: string;
}

export interface IMlLegacyDevice {
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state: number;
    mlId: number;
    mlSerialNumber: string;
    description: string;
    rabbitSynched: boolean;
    rabbitPwd: string;
    connIgnore: boolean;
    simCardLinha: string;
    simCardTechnology: string;
    carrier: string;
    lastSimCardReset: Date;
}
