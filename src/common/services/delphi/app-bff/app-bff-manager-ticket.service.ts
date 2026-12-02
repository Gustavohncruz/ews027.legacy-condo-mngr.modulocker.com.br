import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import * as crypto from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { CahtaTicketService } from "src/common/services/cahta-ticket/cahta-ticket.service";
import {
    ADMIN_TICKET_ALL_DAY_LONG,
    ADMIN_TICKET_DEVICE,
    ADMIN_TICKET_DOIT_ADDRESS,
    ADMIN_TICKET_MANAGER_PROFILE,
    CAHTA_QRCODE_CONN_ID,
    AdminTicketCommand,
} from "src/common/constants/admin-ticket.constants";
import {
    AppManagerTicketRequest,
    AppManagerTicketResult,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/** Quem pediu nao e sindico daquele modulocker. */
export class ManagerTicketDeniedError extends Error {}

/** O modulocker nao tem o que a geracao do ticket precisa. */
export class ManagerTicketMcmError extends Error {}

/**
 * A credencial permanente do sindico, na base legada.
 *
 * Reproduz o `TClientUserNewApp.getCredencialSindico` do Delphi
 * (`Model/Model.clientUser.pas`), que serve o `GET
 * /api_mobile/CredencialSindico/{idMcm}/{idUsuario}` — o QR Code que o sindico
 * mostra ao entregador dos Correios para abrir o armario.
 *
 * Sao duas etapas: conferir que o usuario administra aquele modulocker e montar
 * o ticket CBSP com validade de cinco anos. O Delphi pedia o ticket a um
 * webservice externo (`/api_ticket/v1/AccessLayer/`); aqui ele e montado pelo
 * `CahtaTicketService`, que e o mesmo pacote — o que muda e nao haver uma
 * chamada de rede no meio.
 *
 * As sementes e identificadores de aparelho sao **constantes no Delphi**, e nao
 * dados do modulocker: so `CONNID` e o fuso saem do banco. Ficam aqui como
 * estao la, porque e o que a fechadura aceita.
 */
@Injectable()
export class AppBffManagerTicketService {

    private readonly logger = new Logger(AppBffManagerTicketService.name);

    /** Cinco anos, como o `IncYear(lDataIni, 5)` do Delphi. */
    private static readonly VALIDITY_YEARS = 5;

    /** Sem limite pratico de aberturas: e credencial de uso continuo. */
    private static readonly ACCESS_COUNT = 99;

    /** O identificador do ticket e sorteado, e cabe em seis bytes. */
    private static readonly TICKET_UID_MAX = Math.trunc(2147483647 / 4);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly tickets: CahtaTicketService,
    ) { }

    async issue(request: AppManagerTicketRequest): Promise<AppManagerTicketResult> {

        const idMcm = Number(request?.idMcm);
        const idUsuario = Number(request?.idUsuario);

        if (!await this.isManager(idMcm, idUsuario))
            throw new ManagerTicketDeniedError('Nenhum registro encontrado.');

        const modulocker = await this.modulockerOf(idMcm);

        const start = new Date();
        const end = new Date(start);
        end.setFullYear(end.getFullYear() + AppBffManagerTicketService.VALIDITY_YEARS);

        const { ticket } = await this.tickets.generate({
            connID: CAHTA_QRCODE_CONN_ID,
            deviceSeed: ADMIN_TICKET_DEVICE.seed,
            ticketUid: this.ticketUid(),
            deviceId: ADMIN_TICKET_DEVICE.deviceId,
            userUid: ADMIN_TICKET_DEVICE.userUid,
            secretMask: ADMIN_TICKET_DEVICE.secretMask,
            appSeed: ADMIN_TICKET_DEVICE.appSeed,
            phoneUid: ADMIN_TICKET_DEVICE.phoneUid,
            pwdHash: '',
            accessCount: AppBffManagerTicketService.ACCESS_COUNT,
            passwordTimeout: 50,
            passwordTryCount: 3,
            datetimeStart: start.toISOString(),
            datetimeEnd: end.toISOString(),
            dailyRestriction: ADMIN_TICKET_ALL_DAY_LONG,
            /** Zero: a credencial do sindico nao abre sessao com prazo. */
            sessionTime: 0,
            doItAddress: ADMIN_TICKET_DOIT_ADDRESS,
            doItType: AdminTicketCommand.MANAGER_OPEN,
            doItContent: JSON.stringify({
                IDMCM: idMcm,
                IDUSUARIO: idUsuario,
                PROFILE: ADMIN_TICKET_MANAGER_PROFILE,
            }),
            ack: 1,
            seq: 2,
            timeZone: modulocker.timeZone,
        });

        this.logger.log(`Credencial de sindico emitida para o modulocker ${idMcm}`);

        return { ticket };
    }

    /**
     * Sindico e quem esta no grupo com `FLUSERADM` daquele modulocker.
     *
     * O caminho e longo porque o vinculo no legado nao e direto: o grupo pertence
     * a um proprietario, o proprietario responde por unidades logicas, e a
     * unidade logica e que aponta para o modulocker.
     */
    private async isManager(idMcm: number, idUsuario: number): Promise<boolean> {

        const rows = await this.dataSource.query(`
            SELECT TOP 1 U.IDUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLOWNER O WITH(NOLOCK) ON ( GRUS.IDOWNER = O.IDOWNER )
                JOIN MLOWNER_MLUNIDADELOGICA OUL WITH(NOLOCK) ON ( OUL.IDOWNER = O.IDOWNER )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                    ON ( OUL.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
            WHERE U.STUSUARIO <> 2
              AND GU.FLUSERADM = 1
              AND MD.IDMCM = @0
              AND U.IDUSUARIO = @1
        `, [idMcm, idUsuario]);

        return Boolean(rows?.length);
    }

    private async modulockerOf(
        idMcm: number,
    ): Promise<{ connId: string; timeZone: number }> {

        const [row] = await this.dataSource.query(`
            SELECT DISTINCT M.CONNID, F.GMT
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLMODULE ML WITH(NOLOCK) ON ( M.IDMCM = ML.IDMCM )
                JOIN MLENDERECO E WITH(NOLOCK) ON ( E.IDENDERECO = M.IDENDERECO )
                JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                JOIN MLFUSOHORARIO F WITH(NOLOCK) ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( ML.IDMODULE = UL.IDMODULE )
            WHERE M.IDMCM = @0
        `, [idMcm]) ?? [];

        if (!row?.CONNID)
            throw new ManagerTicketMcmError('Modulocker informado invalido.');

        return { connId: String(row.CONNID), timeZone: Number(row.GMT ?? 0) };
    }

    /** Doze digitos hexadecimais, como o `IntToHex(id, 12)` do Delphi. */
    private ticketUid(): string {

        const drawn = crypto.randomInt(AppBffManagerTicketService.TICKET_UID_MAX);

        return drawn.toString(16).toUpperCase().padStart(12, '0');
    }
}
