import { WppDeliveryAvailableReqInterface } from "./wpp-delivery-available-request.interface";

/**
 * @description Contrato da mensagem que leva ao morador o QR de retirada da
 * encomenda vencida com extensão de prazo (ezvault pickup-extended). Mesmo card
 * da encomenda disponível: `qrcodeData` é o ticket ezvault, `expiresAt` e
 * `expiresAtTime` são a validade do QR e `observation` leva o aviso de prazo
 * vencido. O QR é gerado pelo ews007 a pedido do ews006; o ews003 só formata e envia.
 */
export type WppDeliveryPickupExtendedReqInterface = WppDeliveryAvailableReqInterface;
