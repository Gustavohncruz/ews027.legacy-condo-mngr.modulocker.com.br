import { AppBffUser } from "../../app-bff/types/app-bff-read.interface";

/**
 * O cadastro do morador pelo QRCode do modulocker, do lado legado.
 *
 * Traduz dois passos do contrato do app:
 *
 * - `POST /api_mobile/clientUserFromMCMQRCODE` -> `ews027_appActivationStart`
 * - `PATCH /api_mobile/clientCheckUserFromAdmApp` -> `ews027_appActivationCheck`
 *
 * O codigo de ativacao nunca volta pelo barramento: o que o app apresenta e
 * `sha256(telefone + codigo)`, que e o `ADDTOKEN` do `MLUSUARIO` e tambem o
 * usuario do Basic do `login_mobile` com `newuser: 1`. O codigo em claro existe
 * no `TOKENEMERGENCIAL` e na mensagem enviada.
 */
export interface AppActivationStartRequest {
    phone: string;
    /** O modulocker do QRCode. */
    idMcm: number;
}

export interface AppActivationStartResult {
    /** Ha um pedido de mensagem gravado; o envio e do ews003. */
    queued: boolean;
}

export interface AppActivationCheckRequest {
    /** `sha256(telefone + codigo)`, o `ADDTOKEN` do usuario. */
    tokenHash: string;
}

/**
 * O usuario por tras do codigo conferido.
 *
 * E a **mesma forma** do `ews027_appBffUserRead`, e nao um recorte: o app
 * valida a resposta deste passo exigindo `MCMLIST` com complemento em todos os
 * vinculos (`_userIsValid`, `user_register_controller.dart:328`), e um recorte
 * menor reprovaria ali.
 *
 * Codigo vencido nao vem por aqui: sobe como `RequestTimeout` no `code` da
 * resposta do barramento, porque o app tem tela propria para ele.
 */
export interface AppActivationCheckResult {
    user: AppBffUser;
}

/**
 * O reenvio do codigo de ativacao para quem ja tem cadastro.
 *
 * Um pedido so para as duas telas, porque a escrita e a mesma — o que muda e
 * de quem e o cadastro e quem recebe o codigo:
 *
 * | tela do app | `idUsuario` | `phone` |
 * |---|---|---|
 * | destinatario que ja existe | — | o telefone dele |
 * | trocar de numero | o dele | o numero **novo** |
 *
 * O codigo em claro nunca volta na resposta: o que se guarda e
 * `sha256(telefone + codigo)`, sobre o telefone que **recebeu** a mensagem — na
 * troca de numero e o novo que o morador vai digitar de volta.
 */
export interface AppActivationResendRequest {
    /** Quem recebe o codigo. */
    phone: string;
    /** So na troca de numero: o cadastro que vai receber o token novo. */
    idUsuario?: string;
    /**
     * O login do app de gestao (`clientUserSMSTokenByPhoneADM`): so recebe o
     * codigo quem tem o `FLMANAGEMENTAPP`, e quem nao tem responde `Forbidden`
     * (`TclientUserToken.UpdateSMSTokenByPhoneADM`).
     */
    manager?: boolean;
}

export interface AppActivationResendResult {
    queued: boolean;
}
