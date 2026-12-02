import { ResidenCreatetUnitValueInterface } from "./resident-create-req.interface";

/** Um destinatário do lote: o nome que vai na encomenda e a unidade dele. */
export interface ResidentBulkCreateItemInterface {
    name: string;
    units: ResidenCreatetUnitValueInterface[];
    isHandicap?: boolean;
    receiveOnlyOnHandiBoxes?: boolean;
    isIfoodUser?: boolean;
}

/**
 * Cadastro de N destinatários sob UM telefone, num condomínio da plataforma
 * nova. Aditivo: destinatários que já existem no vínculo e não vierem na lista
 * permanecem.
 *
 * O telefone é a identidade da conta — é por ele que os destinatários se
 * agrupam, e é o que impede que cada nome vire uma conta separada.
 */
export interface ResidentBulkCreateReqInterface {
    phone: string;
    condoId: string;
    residents: ResidentBulkCreateItemInterface[];
}

/** Os ids criados/atualizados, na ORDEM do payload (residents[i] ↔ identifierIds[i]). */
export interface ResidentBulkCreateResInterface {
    accountId: string;
    identifierIds: string[];
}

/**
 * Edição dos destinatários de um telefone num condomínio: **full-replace**.
 *
 * O que vem com `id` é atualizado preservando o destinatário (e portanto a chave
 * de sincronismo com o equipamento); o que vem sem `id` é criado; o que ficou de
 * fora da lista é marcado como removido e sai do modulocker. Lista vazia remove
 * todos os destinatários daquele telefone naquele condomínio.
 */
export interface ResidentBulkReplaceItemInterface extends ResidentBulkCreateItemInterface {
    id?: string;
}

export interface ResidentBulkReplaceReqInterface {
    accountId: string;
    condoId: string;
    residents: ResidentBulkReplaceItemInterface[];
}
