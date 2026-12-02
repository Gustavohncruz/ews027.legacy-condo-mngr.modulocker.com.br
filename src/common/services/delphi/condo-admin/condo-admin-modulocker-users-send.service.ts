import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchStatus, ModulockerDispatchStatusService } from "./modulocker-dispatch-status.service";

/** O modulocker não existe, ou não é de condomínio do escopo de quem pediu. */
export class CondoAdminModulockerNotFoundError extends Error {}

/** O modulocker não pode receber o envio: sem IP, desativado ou sem síndico. */
export class CondoAdminModulockerRefusedError extends Error {}

export interface CondoAdminModulockerUsersSendView {
    modulockerId: string;
    mlSN: string;
    sentToModulocker: {
        state: ModulockerDispatchStatus['state'];
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}

interface ModulockerRow {
    IDMCM: number;
    uuidMcm: string;
    SNMCM: string;
    IP: string;
    STMCM: number;
}

/**
 * O "Enviar atualização de usuários" do MCMManut
 * (`ufrmModulocker.pas:1509`, `util.pas:77`): o modulocker recebe de novo a
 * lista inteira de usuários, sem que cadastro algum mude.
 *
 * O pedido é a mesma linha que o Delphi grava — `MLTASKTRAY` com `TPTASK = 1`,
 * o `IDMCM` do equipamento e, em `IDUSUARIO`, o primeiro síndico ativo dele.
 * É a mesma forma que o job diário `JOB_ACTIONUSERUPDATE_MCM` usa, e na base
 * em uso ela gera comando só para aquele modulocker.
 *
 * O andamento é o da última tarefa de usuários com aquele `IDMCM` — a nossa ou
 * a do job, o que vier por último: as duas mandam a mesma lista.
 */
@Injectable()
export class CondoAdminModulockerUsersSendService {

    private static readonly TASK_NOTE = 'ews027 condoAdminUsersSend';

    private static readonly NO_IP = '0.0.0.0';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
    ) { }

    /**
     * O Delphi só grava a tarefa quando o modulocker tem IP e está ativo, e
     * procura o síndico sob essas mesmas condições; sem síndico ele gravaria
     * `IDUSUARIO = 0`, que a fila não expande. Aqui as duas situações são
     * recusadas, em vez de um pedido que nunca sairia de "não despachado".
     */
    async send(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminModulockerUsersSendView> {

        const mcm = await this.findModulocker(uuidMcm, scopedCondoIds);

        if ((mcm.IP ?? CondoAdminModulockerUsersSendService.NO_IP) === CondoAdminModulockerUsersSendService.NO_IP
            || Number(mcm.STMCM ?? 0) !== 0)
            throw new CondoAdminModulockerRefusedError('Modulocker desativado ou sem IP');

        const [admin] = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = @0 )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 1 AND MD.IDMCM = @0
        `, [Number(mcm.IDMCM)]) ?? [];

        if (!admin) throw new CondoAdminModulockerRefusedError('Não foi localizado nenhum usuário ADM');

        await this.dataSource.transaction((tx) => this.dispatch.enqueue(
            tx,
            'users',
            { idUsuario: Number(admin.IDUSUARIO), idMcm: Number(mcm.IDMCM) },
            CondoAdminModulockerUsersSendService.TASK_NOTE,
        ));

        return this.view(mcm);
    }

    async status(uuidMcm: string, scopedCondoIds?: string[]): Promise<CondoAdminModulockerUsersSendView> {

        return this.view(await this.findModulocker(uuidMcm, scopedCondoIds));
    }

    private async view(mcm: ModulockerRow): Promise<CondoAdminModulockerUsersSendView> {

        const idMcm = Number(mcm.IDMCM);
        const [status] = await this.dispatch.statusOf('users', { idMcm }, [idMcm]);

        return {
            modulockerId: mcm.uuidMcm,
            mlSN: mcm.SNMCM ?? '',
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }

    /**
     * Fora do escopo é "não encontrado", como no resto da gestão: gestor sem
     * condomínio nenhum não acha modulocker algum.
     */
    private async findModulocker(uuidMcm: string, scopedCondoIds?: string[]): Promise<ModulockerRow> {

        if (scopedCondoIds?.length === 0) throw new CondoAdminModulockerNotFoundError('Modulocker não localizado');

        const params: unknown[] = [String(uuidMcm ?? '').toLowerCase()];

        let scope = '1 = 1';

        if (scopedCondoIds) {
            const placeholders = scopedCondoIds.map((condoId) => {
                params.push(String(condoId).toLowerCase());
                return `@${params.length - 1}`;
            });
            scope = `LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) IN (${placeholders.join(', ')})`;
        }

        const [row] = await this.dataSource.query(`
            SELECT M.IDMCM, LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm, M.SNMCM, M.IP, M.STMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) = @0 AND ${scope}
        `, params) ?? [];

        if (!row) throw new CondoAdminModulockerNotFoundError('Modulocker não localizado');

        return row;
    }
}
