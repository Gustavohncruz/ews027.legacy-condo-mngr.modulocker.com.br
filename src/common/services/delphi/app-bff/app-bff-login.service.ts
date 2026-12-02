import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { randomBytes } from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppLoginRequest,
    AppLoginResult,
    AppRenewGuidResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-login/app-login.interface";

/** Credencial recusada. Nunca diz **qual** metade estava errada. */
export class AppLoginDeniedError extends Error {}

/**
 * O `login_mobile` do app, na base legada.
 *
 * As duas consultas sao as do `Infra/Authentication.pas:183`, e o header
 * `newuser` do app troca uma pela outra inteira:
 *
 * | `newuser` | consulta |
 * |---|---|
 * | ausente ou `0` | `WHERE IDUSUARIO = <senha> AND GUID = <usuario>` |
 * | `1` | `WHERE TELEFONE = <senha> AND ADDTOKEN = <usuario>` |
 *
 * **O 426 do legado nao se reproduz.** Depois de autenticar, o Delphi procura
 * um MCM do usuario com `ISUPGRADED = 1` e recusa a sessao inteira quando acha
 * (`Authentication.pas:257`). Era o jeito de o legado se recusar a atender
 * condominio ja migrado; aqui quem escolhe a plataforma e o roteamento do
 * ews044, antes de a requisicao chegar neste servico.
 */
@Injectable()
export class AppBffLoginService {

    private readonly logger = new Logger(AppBffLoginService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async login(request: AppLoginRequest): Promise<AppLoginResult> {

        if (!request?.username || !request?.password)
            throw new AppLoginDeniedError('Credencial incompleta');

        const rows = request.newUser
            ? await this.dataSource.query(
                `SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE TELEFONE = @0 AND ADDTOKEN = @1`,
                [request.password, request.username],
            )
            : await this.dataSource.query(
                `SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE IDUSUARIO = @0 AND GUID = @1`,
                [Number(request.password), request.username],
            );

        if (!rows?.length) throw new AppLoginDeniedError('Credencial invalida');

        return {
            idUsuario: Number(rows[0].IDUSUARIO),
            phone: rows[0].TELEFONE ?? '',
        };
    }

    /**
     * Sorteia a chave de dados do morador — 64 hexadecimais.
     *
     * O `UpdateGUID` (`Model.clientUser.pas:4680`) monta os mesmos 32 bytes com
     * `System.Random`, que nao e criptografico. Aqui o sorteio e CSPRNG; o que o
     * app observa — chave nova a cada cadastro, em 64 hexadecimais corridos —
     * continua igual, e e o formato que o `hex.decode` do app exige.
     */
    async renewGuid(idUsuario: number): Promise<AppRenewGuidResult> {

        const rows = await this.dataSource.query(
            `SELECT IDUSUARIO FROM MLUSUARIO WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) throw new AppLoginDeniedError('Usuario nao localizado');

        const guid = randomBytes(32).toString('hex');

        /**
         * `IDUSUARIOREST` e o proprio morador: quem chama esta rota e o app
         * dele, autenticado como ele, e e assim que a coluna de autoria fica no
         * Delphi (`UpdateUserGUID` le o `IDUSUARIO` da sessao).
         */
        await this.dataSource.query(
            `UPDATE MLUSUARIO SET GUID = @0, IDUSUARIOREST = @1, IDREST = 2 WHERE IDUSUARIO = @1`,
            [guid, idUsuario],
        );

        this.logger.log(`Chave de dados renovada para o usuario ${idUsuario}`);

        return { guid };
    }
}
