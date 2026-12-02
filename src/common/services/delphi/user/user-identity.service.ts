import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { Bus034ResidentService } from "src/components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service";
import { MessageBusResponseCode } from "src/components/ec016.message.bus.modulocker.com.br/message-bus-response.interface";
import { ResidentAccountByPhoneResult } from "src/components/ec016.message.bus.modulocker.com.br/ews034/residents/resident-account.interface";
import {
    UserEnsureByPhoneRequest,
    UserEnsureByPhoneResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-identity.interface";

/** Telefone que nao da para procurar nem gravar. */
export class UserIdentityInvalidError extends Error {}

/**
 * A identidade do morador no legado, pelo telefone.
 *
 * O `MLUSUARIO` **e a pessoa**: uma linha por telefone, com um endereco por
 * modulocker (`MLUSUARIO_MLENDERECO` casa `IDUSUARIO` e `IDMCM`) e os
 * complementos pendurados nesse endereco. O proprio cadastro pelo app do Delphi
 * reaproveita por telefone antes de inserir (`SQL_CLIENTEUSERBYFONE`), e e essa
 * regra que este servico expoe para a plataforma nova.
 *
 * O que ele **nao** faz: vincular a modulocker nenhum. O morador que nasce no
 * ews034 pode nao ter condominio no legado, e a linha de `MLUSUARIO` sozinha ja
 * lhe da o `IDUSUARIO` — que e o numero que o app carrega. O vinculo e outra
 * conversa, e tem canal proprio.
 */
@Injectable()
export class UserIdentityService {

    private readonly logger = new Logger(UserIdentityService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly bus034Resident: Bus034ResidentService,
    ) { }

    async ensureByPhone(request: UserEnsureByPhoneRequest): Promise<UserEnsureByPhoneResult> {

        const digits = UserIdentityService.onlyDigits(request?.phone);

        if (!digits) throw new UserIdentityInvalidError('Telefone invalido');

        const existing = await this.findByPhone(digits, request?.idUsuario);

        const morador = existing ?? await this.create(digits, request?.uuidUsuario);

        if (existing) this.logger.log(`Identidade reaproveitada para o telefone ${digits}: IDUSUARIO ${morador.idUsuario}`);
        else this.logger.log(`Identidade criada para o telefone ${digits}: IDUSUARIO ${morador.idUsuario}`);

        const guid = await this.ensureGuid(morador.idUsuario, morador.guid, request?.guid);

        return { ...morador, guid, reused: !!existing };
    }

    /**
     * A chave de dados do morador, uma so para os dois lados.
     *
     * **Quem manda e o legado.** Linha que ja tem chave nao troca: e ela que o
     * Basic do login carrega, e e ela que o bloqueio anula e o desbloqueio
     * rotaciona. Trocar aqui invalidaria a sessao do aparelho e toda senha de
     * retirada ja emitida.
     *
     * A chave de fora so entra quando a linha nao tem nenhuma — o caso do
     * morador que nasceu na plataforma nova e chega aqui com a dele pronta.
     */
    private async ensureGuid(idUsuario: number, atual: string, oferecida?: string): Promise<string> {

        if (atual) return atual;

        if (!oferecida) return '';

        await this.dataSource.query(`
            UPDATE MLUSUARIO SET GUID = @0, IDREST = 2 WHERE IDUSUARIO = @1 AND ( GUID IS NULL OR GUID = '' )
        `, [oferecida, idUsuario]);

        this.logger.log(`Chave de dados adotada da plataforma nova para o IDUSUARIO ${idUsuario}`);

        return oferecida;
    }

    /**
     * O `IDUSUARIO` da conta do telefone na plataforma nova, ou `0`.
     *
     * No ews034 o telefone **e a conta**, e os destinatarios ficam pendurados
     * nela; aqui cada destinatario e uma linha de `MLUSUARIO` com o mesmo
     * telefone. Quando a conta existe la, e o numero dela que responde por "a
     * pessoa deste telefone" — e e o que o app carrega. Sem ele vale a regra do
     * Delphi, a mais nova, que escolheria a linha do ultimo destinatario
     * sincronizado.
     *
     * **Falha da plataforma nova nao derruba a busca**: vale a regra do Delphi,
     * que e como o legado sempre funcionou.
     */
    async accountOwnerOf(phone: string): Promise<number> {

        const digits = UserIdentityService.onlyDigits(phone);

        if (!digits) return 0;

        try {

            const response = await this.bus034Resident.accountByPhone({ phone: digits });

            if (response?.code !== MessageBusResponseCode.Ok) return 0;

            return Number((response.payload as ResidentAccountByPhoneResult)?.mlUsuarioIdx) || 0;

        } catch (error) {

            this.logger.warn(`Conta do telefone ${digits} indisponivel na plataforma nova; vale a linha mais nova: ${error?.message}`);
            return 0;
        }
    }

    /**
     * A ordem e a do `SQL_CLIENTEUSERBYFONE` do Delphi: entre varios cadastros
     * com o mesmo telefone ganha o de menor `STUSUARIO` e, empatado, o mais
     * recente. Telefone repetido acontece no legado — numero que trocou de
     * dono, cadastro refeito, importacao que trouxe o mesmo contato duas vezes
     * —, e sem esta ordem a identidade cairia num cadastro bloqueado.
     *
     * O empate e da conta da plataforma nova quando ela ja tem numero: cada
     * destinatario dela e uma linha aqui, e a mais nova e a do ultimo
     * destinatario sincronizado, e nao a pessoa.
     */
    private async findByPhone(phone: string, idDaConta?: number): Promise<{ idUsuario: number; uuidUsuario: string; guid: string } | undefined> {

        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO, UUIDUSUARIO, GUID FROM MLUSUARIO
            WHERE TELEFONE = @0
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, Number(idDaConta) || 0]);

        if (!rows?.length) return undefined;

        return {
            idUsuario: Number(rows[0].IDUSUARIO),
            uuidUsuario: String(rows[0].UUIDUSUARIO ?? ''),
            guid: String(rows[0].GUID ?? ''),
        };
    }

    /**
     * A linha nasce com o telefone e com o uuid da plataforma que pediu.
     *
     * Nome, complementos e vinculo chegam depois, pelo sincronismo do morador
     * ou pelo cadastro no proprio app. `IDREST = 2` marca a origem, como nos
     * outros caminhos do app.
     *
     * **O uuid oferecido e o que faz o resto chegar.** A gravacao do cadastro
     * (`updateUserCondo`) e o insert da encomenda localizam o `MLUSUARIO` por
     * `UUIDUSUARIO`; com o uuid sorteado pelo banco, essas duas buscas nao
     * achavam a linha do morador que nasceu na plataforma nova — o nome e o
     * token nunca chegavam, e a encomenda dele era recusada com "usuario nao
     * encontrado".
     *
     * Sem uuid oferecido a coluna cai no default do banco, que e como o Delphi
     * sempre gravou. Por isso a linha e relida depois do insert nos dois casos.
     */
    private async create(phone: string, uuidOferecido?: string): Promise<{ idUsuario: number; uuidUsuario: string; guid: string }> {

        const inserted = uuidOferecido
            ? await this.dataSource.query(`
                INSERT INTO MLUSUARIO ( TELEFONE, IDREST, UUIDUSUARIO )
                VALUES ( @0, 2, @1 );
                SELECT SCOPE_IDENTITY() AS ID;
            `, [phone, uuidOferecido])
            : await this.dataSource.query(`
                INSERT INTO MLUSUARIO ( TELEFONE, IDREST )
                VALUES ( @0, 2 );
                SELECT SCOPE_IDENTITY() AS ID;
            `, [phone]);

        const idUsuario = Number(inserted?.[0]?.ID);

        if (!idUsuario) throw new Error('Erro na gravacao do usuario');

        const rows = await this.dataSource.query(`
            SELECT UUIDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0
        `, [idUsuario]);

        return { idUsuario, uuidUsuario: String(rows?.[0]?.UUIDUSUARIO ?? ''), guid: '' };
    }

    private static onlyDigits(phone: string): string {
        return (phone ?? '').replace(/\D/g, '');
    }
}
