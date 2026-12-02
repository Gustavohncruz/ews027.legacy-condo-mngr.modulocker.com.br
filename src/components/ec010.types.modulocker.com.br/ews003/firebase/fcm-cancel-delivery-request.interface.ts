import { FcmCallEnvelope } from './fcm-common.interface';

/**
 * Helper bus-fcm-cancel-delivery — credentialType '1', como a entrega.
 *
 * O sindico cancelou a encomenda: o app precisa **tirar** a credencial que ja
 * guardou, e por isso o push carrega o mesmo `credentialId` e `credentialType`
 * da entrega original, com `status` zerado. O texto conta ao morador o que
 * aconteceu; a credencial e' o que some da tela.
 *
 * ## Sobre o original
 *
 * O Delphi monta este push com `Firebase_Data_CancelDelivery`
 * (`Model.Transaction.pas:5266`), que tem **onze** marcadores e recebe os mesmos
 * **nove** argumentos do template da entrega normal — a chamada estoura no
 * `Format` e o `try..except` em volta engole. Na pratica o morador nao recebe
 * aviso nenhum ao ter a encomenda cancelada.
 *
 * Os dois campos a mais do original sao o numero da caixa e a data no corpo da
 * mensagem, e e' o que `box` e `canceledAt` carregam aqui.
 */
export interface FcmCancelDeliveryReqInterface extends FcmCallEnvelope {
    /** A credencial que o app deve remover: a mesma da entrega cancelada. */
    credentialId: number | string;
    /** A caixa, como aparece para o morador. */
    box: string;
    /** Quando o cancelamento aconteceu, ja no formato que a mensagem mostra. */
    canceledAt: string;
    locker?: string;
    badge?: number;
}
