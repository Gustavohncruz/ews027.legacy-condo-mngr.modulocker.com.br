import { randomInt } from "crypto";
import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { ModulockerDispatchStatusService } from "../condo-admin/modulocker-dispatch-status.service";
import {
    CondoAdminModulockerNotFoundError,
    CondoAdminModulockerRefusedError,
    CondoAdminModulockerUsersSendService,
} from "../condo-admin/condo-admin-modulocker-users-send.service";
import { RegistryRefusedError } from "./registry-command.service";
import { RegistryModulockerNotFoundError } from "./registry-query.service";

export type RegistrySendKind = 'users' | 'config';

export interface RegistrySendView {
    modulockerId: string;
    kind: RegistrySendKind;
    sentToModulocker: {
        state: string;
        requestedAt: Date | null;
        confirmedAt: Date | null;
    };
}

export interface RegistryNormalizeView {
    modulockerId: string;
    tag: number;
    queued: Array<{ legacyId: number; tid: number; url: string }>;
}

interface McmRow {
    IDMCM: number;
    uuidMcm: string;
    IP: string | null;
}

/**
 * Os comandos ao equipamento do MCMManut: o menu "Enviar" da pesquisa
 * (`ufrmModulocker.pas:1480-1559`) e o "Normalizar Box" da ficha.
 *
 * Os envios são o que o `SendCommand` grava de fato (`util.pas:77-156`): uma
 * tarefa em `MLTASKTRAY`, com o síndico ativo do modulocker em `IDUSUARIO`.
 * Todos recusam modulocker sem IP, que o form simplesmente ignorava.
 */
@Injectable()
export class RegistryDeviceService {

    private static readonly NO_IP = '0.0.0.0';
    private static readonly TASK_NOTE = 'Manutenção do cadastro legado';
    private static readonly QUEUE_HEADER = 'token=0123456789ABCDEF';
    private static readonly MAX_TID = 2147483647;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly dispatch: ModulockerDispatchStatusService,
        private readonly usersSend: CondoAdminModulockerUsersSendService,
    ) { }

    /** "Enviar atualização de usuários": o mesmo envio da gestão do condomínio, sem recorte de escopo. */
    async sendUsers(uuid: string): Promise<RegistrySendView> {

        try {

            const view = await this.usersSend.send(uuid);

            return { modulockerId: view.modulockerId, kind: 'users', sentToModulocker: view.sentToModulocker };

        } catch (error) {

            if (error instanceof CondoAdminModulockerNotFoundError) throw new RegistryModulockerNotFoundError(error.message);
            if (error instanceof CondoAdminModulockerRefusedError) throw new RegistryRefusedError(error.message);
            throw error;
        }
    }

    /**
     * "Enviar atualização de configuração" e "Enviar reset": no form os dois
     * gravam a mesma tarefa de configuração (`TPTASK = 2`); o comando 8 do
     * reset vai só no corpo, que o `SendCommand` descarta.
     */
    async sendConfig(uuid: string, note: string): Promise<RegistrySendView> {

        const mcm = await this.findMcm(uuid);

        RegistryDeviceService.requireIp(mcm);

        const [admin] = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLUSUARIO_MLENDERECO UE WITH(NOLOCK) ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = @0 )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK) ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = GRUS.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
            WHERE ISNULL(GU.STUSUARIO, 0) = 0 AND ISNULL(GU.FLUSERADM, 0) = 1 AND M.IDMCM = @0
                AND ISNULL(M.STMCM, 0) = 0
        `, [mcm.IDMCM]) ?? [];

        await this.dataSource.transaction((tx) => this.dispatch.enqueue(
            tx,
            'config',
            { idMcm: mcm.IDMCM, idUsuario: admin ? Number(admin.IDUSUARIO) : undefined },
            `${RegistryDeviceService.TASK_NOTE}: ${note}`,
        ));

        return this.view(mcm, 'config');
    }

    /** Onde está o último envio deste tipo, do pedido à confirmação do equipamento. */
    async sendStatus(uuid: string, kind: RegistrySendKind): Promise<RegistrySendView> {

        return this.view(await this.findMcm(uuid), kind);
    }

    /**
     * "Normalizar Box". O botão da ficha só gravava a tarefa de configuração;
     * quem de fato normaliza é o relatório de box com defeito
     * (`uFrmRelBoxDefeito.pas:87-161`), e é ele que se segue: a ação 1 com o
     * cenário 1 da porta e o comando 7, direto em `MLQUEUECMD`, e a
     * notificação de defeito da porta marcada como normalizada.
     */
    async normalizeBox(uuid: string, tag: number): Promise<RegistryNormalizeView> {

        const mcm = await this.findMcm(uuid);

        RegistryDeviceService.requireIp(mcm);

        const [box] = await this.dataSource.query(`
            SELECT B.IDBOX
            FROM MLBOX B WITH(NOLOCK)
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = B.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
            WHERE MD.IDMCM = @0 AND B.TAG = @1
        `, [mcm.IDMCM, Number(tag)]) ?? [];

        if (!box) throw new RegistryModulockerNotFoundError(`A porta ${tag} não está no modulocker`);

        const commands = [
            {
                url: `/action/v1/${mcm.IDMCM}`,
                body: (tid: number) => ({ tid, action: 1, args: { list: [{ tag: Number(tag), scenario: 1 }] } }),
            },
            {
                url: `/command/v1/${mcm.IDMCM}`,
                body: (tid: number) => ({ tid, command: 7, args: { box: Number(tag) } }),
            },
        ];

        const queued: RegistryNormalizeView['queued'] = [];

        await this.dataSource.transaction(async (tx) => {

            for (const command of commands) {

                const tid = randomInt(1, RegistryDeviceService.MAX_TID);

                const [row] = await tx.query(`
                    INSERT INTO MLQUEUECMD ( DTCMD, STCMD, URL, BODY, HEADER, HOST, IDMCM )
                    OUTPUT INSERTED.IDQUEUECMD id
                    VALUES ( GETDATE(), 0, @0, @1, @2, @3, @4 )
                `, [
                    command.url,
                    JSON.stringify(command.body(tid)),
                    RegistryDeviceService.QUEUE_HEADER,
                    String(mcm.IP).trim(),
                    mcm.IDMCM,
                ]);

                queued.push({ legacyId: Number(row.id), tid, url: command.url });
            }

            await tx.query(`UPDATE MLNOTIFBOXDEFEITO SET BOXNORMALIZADO = 1 WHERE IDBOX = @0`, [Number(box.IDBOX)]);
        });

        return { modulockerId: mcm.uuidMcm, tag: Number(tag), queued };
    }

    private async view(mcm: McmRow, kind: RegistrySendKind): Promise<RegistrySendView> {

        const [status] = await this.dispatch.statusOf(kind, { idMcm: mcm.IDMCM }, [mcm.IDMCM]);

        return {
            modulockerId: mcm.uuidMcm,
            kind,
            sentToModulocker: {
                state: status.state,
                requestedAt: status.requestedAt,
                confirmedAt: status.confirmedAt,
            },
        };
    }

    private async findMcm(uuid: string): Promise<McmRow> {

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(uuid ?? '')))
            throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        const [mcm] = await this.dataSource.query(`
            SELECT IDMCM, LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuidMcm, IP FROM MLMCM WITH(NOLOCK) WHERE UUIDMCM = @0
        `, [String(uuid)]) ?? [];

        if (!mcm) throw new RegistryModulockerNotFoundError('Modulocker não localizado');

        return { IDMCM: Number(mcm.IDMCM), uuidMcm: mcm.uuidMcm, IP: mcm.IP };
    }

    private static requireIp(mcm: McmRow): void {

        const ip = String(mcm.IP ?? '').trim();

        if (!ip || ip === RegistryDeviceService.NO_IP) throw new RegistryRefusedError('Modulocker sem IP');
    }
}
