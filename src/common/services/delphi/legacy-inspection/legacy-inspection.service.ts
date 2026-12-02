import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffAdminTicketService } from "../app-bff/app-bff-admin-ticket.service";
import { BusWppMessageService } from "src/components/ec016.message.bus.modulocker.com.br/wpp-message/wpp-message.service";

/** O modulocker não existe, ou não é de um condomínio do escopo de quem pediu. */
export class LegacyInspectionNotFoundError extends Error {}

/** O que a abertura para inspeção precisa, já validado na borda. */
export interface LegacyInspectionRequest {
    serialNumber: string;
    tag: number;
    expiresIntervalHours: number;
}

/** O ticket de inspeção, com o que a tela mostra dele. */
export interface LegacyInspectionTicket {
    ticket: string;
    serialNumber: string;
    expiresAt: string;
}

/**
 * A abertura de box vazio para inspeção nos condomínios do Delphi.
 *
 * Este serviço é a concha: o ticket é montado pelo `AppBffAdminTicketService`,
 * como os demais tickets de gestão. O que mora aqui é a costura do console —
 * achar o modulocker pelo serial **dentro do escopo de condomínio** de quem
 * pediu, e entregar o QR por WhatsApp quando o destinatário não está na tela.
 */
@Injectable()
export class LegacyInspectionService {

    private readonly logger = new Logger(LegacyInspectionService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly ticketService: AppBffAdminTicketService,
        private readonly wpp: BusWppMessageService,
    ) { }

    async open(
        request: LegacyInspectionRequest,
        adminId: string,
        scopedCondoIds?: string[],
    ): Promise<LegacyInspectionTicket> {

        const idMcm = await this.mcmOf(request.serialNumber, scopedCondoIds);

        const generated = await this.ticketService.inspectionOpenFromPlatform(
            idMcm, adminId, request.tag, request.expiresIntervalHours,
        );

        return {
            ticket: generated.ticket,
            serialNumber: generated.serialNumber,
            expiresAt: generated.expiresAt.toISOString(),
        };
    }

    /** O mesmo ticket de {@link open}, que só segue pelo WhatsApp: a resposta não o leva. */
    async openByWhatsapp(
        request: LegacyInspectionRequest,
        recipient: { phone: string },
        adminId: string,
        scopedCondoIds?: string[],
    ): Promise<{ serialNumber: string; expiresAt: string }> {

        const generated = await this.open(request, adminId, scopedCondoIds);

        const response = await this.wpp.sendDevTechnicianQrcode({
            to: recipient.phone,
            qrcode: generated.ticket,
            serialNumber: generated.serialNumber,
            description: `Inspeção: abrir box ${request.tag} | validade ${request.expiresIntervalHours}h`,
        });

        if (!response?.success)
            throw new Error('Falha ao enviar o QR code por WhatsApp');

        this.logger.log(`QR de inspeção do modulocker ${generated.serialNumber} enviado por WhatsApp`);

        return { serialNumber: generated.serialNumber, expiresAt: generated.expiresAt };
    }

    /**
     * O `IDMCM` do serial, conferido contra o escopo. Fora do escopo responde
     * **não encontrado**, e não "sem permissão": distinguir as duas confirmaria
     * a existência do serial para quem varre. Escopo vazio é gestor sem
     * condomínio nenhum, e não ausência de escopo.
     */
    private async mcmOf(serialNumber: string, scopedCondoIds?: string[]): Promise<number> {

        if (scopedCondoIds?.length === 0)
            throw new LegacyInspectionNotFoundError('Modulocker não localizado');

        const params: unknown[] = [serialNumber];
        const scope = scopedCondoIds
            ? `AND I.UUIDINSTALL IN (${scopedCondoIds.map((id) => `TRY_CONVERT(uniqueidentifier, @${params.push(id) - 1})`).join(', ')})`
            : '';

        const [row] = await this.dataSource.query(`
            SELECT TOP 1 M.IDMCM
            FROM MLMCM M WITH(NOLOCK)
                JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
            WHERE M.SNMCM = @0 ${scope}
        `, params) ?? [];

        if (!row) throw new LegacyInspectionNotFoundError('Modulocker não localizado');

        return Number(row.IDMCM);
    }
}
