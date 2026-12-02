import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchTracker } from "../condo-admin/modulocker-dispatch-tracker";
import { AppBffUserRemoveFromMcmRequest } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/** O morador nao foi informado, ou a lista de modulockers veio vazia. */
export class UserRemoveRequestError extends Error {}

/**
 * O sindico tira o morador de um ou mais modulockers.
 *
 * Reproduz `TClientUserNewDest.DeleteUserToMCM` do Delphi
 * (`Model/Model.clientUser.pas:3122`), que serve o `DELETE /deleteUser`.
 *
 * **O nome mente.** Nada e apagado: o vinculo de grupo fica marcado como
 * removido (`STUSUARIO = 2`) e o cadastro do morador continua inteiro, com o
 * historico dele naquele condominio. Quem apaga em cascata e a recusa de
 * autorizacao, que e outra rota.
 */
@Injectable()
export class AppBffUserRemoveService {

    private readonly logger = new Logger(AppBffUserRemoveService.name);

    /** Vinculo removido, como o Delphi o numera. */
    private static readonly REMOVIDO = 2;

    /** `IDREST = 2` marca a origem: veio da remocao pela tela do sindico. */
    private static readonly ORIGEM_REMOCAO = 2;

    /** `TPTASK = 1` e o aviso de novidade de usuario; `STTASK = 0`, pendente. */
    private static readonly TASK_NOTIFY_USER = 1;
    private static readonly TASK_PENDING = 0;
    private static readonly TASK_NOTE = 'BFF AppBffUserRemoveService';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Marca o vinculo como removido em todos os grupos dos modulockers dados.
     *
     * A lista inteira entra numa so escrita, como no original: o `IN` sobre
     * `M.IDMCM` resolve de uma vez os grupos de cada equipamento. Fazer um por
     * vez trocaria uma operacao atomica por varias.
     */
    async remove(request: AppBffUserRemoveFromMcmRequest): Promise<{ alcancados: number }> {

        const idUsuario = Number(request?.userId);
        const mcms = (request?.mcmIds ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id) && id > 0);

        if (!idUsuario) throw new UserRemoveRequestError('Morador nao informado');
        if (!mcms.length) throw new UserRemoveRequestError('Modulocker nao informado');

        /**
         * `IDUSUARIOREST` e o sindico logado. Sem ele a auditoria registra quem
         * foi removido em vez de quem removeu.
         */
        const idSindico = Number(request?.requesterId) || idUsuario;

        /**
         * A lista vai interpolada porque `IN (@n)` com parametro casa um valor
         * so. Os valores ja passaram por `Number.isInteger` acima, e por isso
         * nao ha texto de fora chegando ao SQL.
         */
        const alcancados = await this.dataSource.query(`
            UPDATE GU SET GU.STUSUARIO = @1, GU.IDUSUARIOREST = @2, GU.IDREST = @3
            FROM MLGRUPOUSUARIO_MLUSUARIO GU
                JOIN MLGRUPOUSUARIO G ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
                JOIN MLMODULE M ON ( M.IDMODULE = UL.IDMODULE )
            WHERE M.IDMCM IN ( ${mcms.join(', ')} ) AND GU.IDUSUARIO = @0
        `, [
            idUsuario,
            AppBffUserRemoveService.REMOVIDO,
            idSindico,
            AppBffUserRemoveService.ORIGEM_REMOCAO,
        ]);

        await this.notifyModulocker(idUsuario);

        this.logger.log(
            `Morador ${idUsuario} removido de ${mcms.length} modulocker(s) por ${idSindico}`,
        );

        return { alcancados: Array.isArray(alcancados) ? alcancados.length : mcms.length };
    }

    /**
     * Avisa o equipamento de que houve novidade de usuario.
     *
     * O original enfileira depois da escrita e ignora falha da fila: a remocao
     * ja esta gravada, e perder o aviso e menos pior que devolver erro ao
     * sindico.
     */
    private async notifyModulocker(idUsuario: number): Promise<void> {

        try {

            const [inserted] = await this.dataSource.query(`
                INSERT INTO MLTASKTRAY ( TPTASK, STTASK, IDUSUARIO, DTTASK, OBS )
                VALUES ( @0, @1, @2, GETUTCDATE(), @3 );
                SELECT CAST(SCOPE_IDENTITY() AS INT) AS ID;
            `, [
                AppBffUserRemoveService.TASK_NOTIFY_USER,
                AppBffUserRemoveService.TASK_PENDING,
                idUsuario,
                AppBffUserRemoveService.TASK_NOTE,
            ]) ?? [];

            ModulockerDispatchTracker.record({
                idTaskTray: Number(inserted?.ID),
                task: AppBffUserRemoveService.TASK_NOTIFY_USER,
                idUsuario,
            });

        } catch (error) {

            this.logger.warn(
                `Remocao gravada, mas a fila do equipamento nao aceitou o aviso -> ${error instanceof Error ? error.message : error}`,
            );
        }
    }
}
