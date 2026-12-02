import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffManagerLoginResult,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * A senha de gestao do sindico.
 *
 * Reproduz `TclientUserApp.getClientuserLogin` (`Model.clientUser.pas:5217`),
 * `TclientUserUpdateSenha.SetPassword` (`:7516`) e o recorte de
 * `TClientUserADMMCM.getUserMCMList` (`:6590`) que confere a senha.
 *
 * **A senha viaja e fica gravada em texto puro.** E assim no Delphi, que roda
 * hoje nesta base: `SENHA = 'abc'` na gravacao e `AND SENHA = 'abc'` na
 * conferencia. Guardar hash aqui quebraria o login pelo Delphi, que continua
 * atendendo os mesmos usuarios — trocar isso e decisao de produto, e precisa dos
 * dois lados ao mesmo tempo.
 */
@Injectable()
export class AppBffManagerPasswordService {

    private readonly logger = new Logger(AppBffManagerPasswordService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * O sindico ja tem senha de gestao?
     *
     * Morador inexistente e senha vazia dao o mesmo `false` — no Delphi os dois
     * caem no `204`, e distinguir contaria a quem pergunta que o usuario existe.
     */
    async has(idUsuario: number): Promise<boolean> {

        const [row] = await this.dataSource.query(
            `SELECT SENHA FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        ) ?? [];

        return !!String(row?.SENHA ?? '').trim();
    }

    /**
     * Grava a senha de gestao.
     *
     * `IDUSUARIOREST` sai com o proprio morador, como no resto deste servico: o
     * canal nao carrega quem operou a tela, e inventar um autor seria pior que
     * registrar o dono do cadastro.
     */
    async save(idUsuario: number, password: string): Promise<boolean> {

        const rows = await this.dataSource.query(
            `SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) return false;

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET SENHA = @1, IDUSUARIOREST = @0, IDREST = 2
            WHERE IDUSUARIO = @0
        `, [idUsuario, password]);

        this.logger.log(`Senha de gestao gravada para o usuario ${idUsuario}`);

        return true;
    }

    /**
     * Confere a senha e devolve os modulockers que o sindico administra.
     *
     * Sem linha, o login e recusado — e o mesmo desfecho de usuario inexistente,
     * como no Delphi, onde a busca ja vem com `IDUSUARIO` e `SENHA` juntos.
     */
    async login(idUsuario: number, password: string): Promise<AppBffManagerLoginResult | undefined> {

        const [usuario] = await this.dataSource.query(
            `SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0 AND SENHA = @1`,
            [idUsuario, password],
        ) ?? [];

        if (!usuario) return undefined;

        const rows = await this.dataSource.query(`
            SELECT M.IDMCM
            FROM MLGRUPOUSUARIO_MLUSUARIO UGRU WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO GRU WITH(NOLOCK) ON ( UGRU.IDGRUPOUSUARIO = GRU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRU.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( M.IDMODULE = UL.IDMODULE )
            WHERE UGRU.IDUSUARIO = @0
        `, [idUsuario]);

        const mcmIds = [...new Set((rows ?? [])
            .map((row: Record<string, unknown>) => Number(row.IDMCM))
            .filter((id: number) => !!id))] as number[];

        return { userId: String(idUsuario), mcmIds };
    }
}
