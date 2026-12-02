import { AccountTypes } from "src/components/ec010.types.modulocker.com.br/account/account-types.enum";
import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { ISessionSnapshot } from "src/components/ec022.audit-log.modulocker.com.br";

/**
 * A sessao da plataforma, no formato que o ec022 publica.
 *
 * E o que poe **o nome do nosso usuario** no audit log de uma operacao que
 * acontece na base do Delphi. O legado nao sabe quem executou — as colunas de
 * autoria dele apontam para `MLUSUARIO`, e o operador de backoffice nao tem
 * linha la. A autoria da plataforma e esta.
 *
 * O perfil sai pela chave do enum, e nao pelo numero: auditoria e lida por
 * gente, e `backoffice` diz mais que `1`.
 *
 * Sem `id` ou sem `name` nao ha sessao auditavel — `null` faz o ec022 descartar
 * o evento em silencio, que e o caso de cron, listener e chamada sem JWT.
 */
export function extractAuditSession(request: any): ISessionSnapshot | null {

    const user: IAuthUser = request?.user;

    if (!user?.id || !user?.name) return null;

    return {
        userId: user.id,
        userName: user.name,
        userEmail: user.email ?? null,
        userRole: AccountTypes[user.accountType] ?? null,
    };
}
