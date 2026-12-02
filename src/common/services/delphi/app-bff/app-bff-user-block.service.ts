import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { randomUUID } from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchTracker } from "../condo-admin/modulocker-dispatch-tracker";

/** Quem desbloqueia precisa ser um administrador ativo. */
export class UserBlockAdminError extends Error {}

/**
 * O bloqueio do morador pelo sindico.
 *
 * Reproduz `TclientUserApp.BlockUser` e `.UnBlockUser` do Delphi
 * (`Model.clientUser.pas:4807` e `:4842`).
 *
 * **O que bloqueia o app e o `IDSTAPP`**, e nao o `STUSUARIO` da conta: e o
 * campo que o app le como `APPSTATUS`. A primeira versao deste servico escrevia
 * `MLUSUARIO.STUSUARIO`, que e outro eixo — o da existencia da conta —, e por
 * isso a tela nao via bloqueio nenhum e o desbloqueio nao surtia efeito.
 *
 * Sao tres escritas, e nao uma:
 *
 * 1. `MLUSUARIO.IDSTAPP` e o `GUID` — bloquear apaga a chave do aparelho, e
 *    desbloquear emite uma nova, que e o que faz o app repetir o login.
 * 2. `MLGRUPOUSUARIO_MLUSUARIO.STUSUARIO` — o vinculo com cada modulocker.
 * 3. `MLTASKTRAY` — o aviso ao equipamento.
 */
@Injectable()
export class AppBffUserBlockService {

    /** `IDSTAPP`: 3 bloqueado; 1 aguardando ativacao; 2 ativo. */
    private static readonly APP_BLOQUEADO = 3;

    /** Vinculo: 3 suspenso, 0 ativo, 2 removido — este ultimo nao se mexe. */
    private static readonly VINCULO_SUSPENSO = 3;
    private static readonly VINCULO_ATIVO = 0;
    private static readonly VINCULO_REMOVIDO = 2;

    /** `IDREST = 2` marca a origem: veio da tela do sindico. */
    private static readonly ORIGEM_SINDICO = 2;

    /** `TPTASK = 1` e o aviso de novidade de usuario; `STTASK = 0`, pendente. */
    private static readonly TASK_NOTIFY_USER = 1;
    private static readonly TASK_PENDING = 0;

    private readonly logger = new Logger(AppBffUserBlockService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Devolve `false` quando o morador nao existe no legado.
     *
     * Nao e erro: o ews044 manda para as duas plataformas, e quem so vive na
     * nova faria esta falhar sempre.
     *
     * `adminVerified` vem do ews044 quando ele ja conferiu o sindico em alguma
     * das plataformas: o desbloqueio entao nao exige que ele seja sindico aqui.
     */
    async save(
        idUsuario: number,
        blocked: boolean,
        decidedBy?: string,
        adminVerified = false,
    ): Promise<boolean> {

        const rows = await this.dataSource.query(
            `SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) return false;

        const sindico = Number(decidedBy) || idUsuario;

        if (blocked) {
            await this.block(idUsuario, sindico);
        } else {
            await this.unblock(idUsuario, sindico, adminVerified);
        }

        await this.notifyModulocker(idUsuario);

        this.logger.log(
            `Morador ${idUsuario} ${blocked ? 'bloqueado' : 'desbloqueado'} por ${sindico}`,
        );

        return true;
    }

    /**
     * Bloquear apaga o `GUID`.
     *
     * Sem a chave de dados o aparelho nao decifra mais nada e precisa refazer o
     * login, que ai encontra `IDSTAPP = 3` e para. Deixar o `GUID` faria o app
     * seguir funcionando com o que ja tinha em maos.
     */
    private async block(idUsuario: number, sindico: number): Promise<void> {

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = @1, GUID = NULL, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0
        `, [
            idUsuario,
            AppBffUserBlockService.APP_BLOQUEADO,
            sindico,
            AppBffUserBlockService.ORIGEM_SINDICO,
        ]);

        /**
         * `STUSUARIO <> 2` preserva quem ja tinha sido removido do modulocker.
         * O bloqueio tira tambem a gestao (`FLUSERADM = 0`), e o desbloqueio
         * nao a devolve (`Model.clientUser.pas:5202`).
         */
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET FLUSERADM = 0, STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0 AND STUSUARIO <> @4
        `, [
            idUsuario,
            AppBffUserBlockService.VINCULO_SUSPENSO,
            sindico,
            AppBffUserBlockService.ORIGEM_SINDICO,
            AppBffUserBlockService.VINCULO_REMOVIDO,
        ]);
    }

    /**
     * Desbloquear emite um `GUID` novo e devolve o `IDSTAPP` que a conta tinha.
     *
     * **1 ou 2, decidido pelo `TOKEN`**: quem tem token de ativacao guardado
     * volta para `2` (ativo) e quem nao tem volta para `1` (aguardando
     * ativacao). Fixar `2` deixaria entrar quem nunca ativou o cadastro.
     */
    private async unblock(idUsuario: number, sindico: number, adminVerified: boolean): Promise<void> {

        if (!adminVerified) await this.assertAdmin(sindico);

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET IDSTAPP = CASE WHEN LEN(ISNULL(TOKEN, 'INTEGRADOR')) > 20 THEN 2 ELSE 1 END,
                GUID = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0
        `, [
            idUsuario,
            randomUUID().toUpperCase(),
            sindico,
            AppBffUserBlockService.ORIGEM_SINDICO,
        ]);

        /** So os vinculos que **este** bloqueio suspendeu voltam a valer. */
        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @1, IDUSUARIOREST = @2, IDREST = @3
            WHERE IDUSUARIO = @0 AND STUSUARIO = @4
        `, [
            idUsuario,
            AppBffUserBlockService.VINCULO_ATIVO,
            sindico,
            AppBffUserBlockService.ORIGEM_SINDICO,
            AppBffUserBlockService.VINCULO_SUSPENSO,
        ]);
    }

    /**
     * Quem desbloqueia precisa administrar algum modulocker, e estar ativo.
     *
     * E a mesma conferencia do original, que rende 400 quando nao acha. Sem ela
     * qualquer conta com token valido desbloquearia qualquer morador.
     */
    private async assertAdmin(sindico: number): Promise<void> {

        if (!(await this.isActiveManager(sindico))) {
            throw new UserBlockAdminError(
                'Nao foi localizado o usuario administrador informado.',
            );
        }
    }

    /** Usuario ativo que administra algum modulocker, com o vinculo ativo. */
    async isActiveManager(sindico: number): Promise<boolean> {

        const linhas = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( U.IDUSUARIO = GU.IDUSUARIO )
            WHERE ISNULL(U.STUSUARIO, 0) = 0
              AND ISNULL(GU.STUSUARIO, 0) = 0
              AND ISNULL(GU.FLUSERADM, 0) = 1
              AND U.IDUSUARIO = @0
        `, [sindico]);

        return !!linhas?.length;
    }

    /** O aviso ao equipamento; falha dele nao desfaz a decisao ja gravada. */
    private async notifyModulocker(idUsuario: number): Promise<void> {

        try {

            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffUserBlockService.TASK_NOTIFY_USER,
                AppBffUserBlockService.TASK_PENDING,
                idUsuario,
                'BFF AppBffUserBlockService',
            ]) ?? [];

            ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffUserBlockService.TASK_NOTIFY_USER,
                idUsuario,
            });

        } catch (error) {

            this.logger.warn(
                `Decisao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`,
            );
        }
    }
}
