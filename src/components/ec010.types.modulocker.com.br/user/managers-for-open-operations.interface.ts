/**
 * @description Gestor que pode autorizar uma abertura de box pelo painel:
 * usuário de conta backoffice com perfil Backoffice ou Devops e telefone
 * cadastrado. Respondido pelo ews002, dono dos usuários e perfis.
 */
export interface ManagerForOpenOperationsInterface {
    id: string;
    name: string;
    /** Telefone que recebe o token por WhatsApp. Não sai do backend. */
    phone: string;
}
