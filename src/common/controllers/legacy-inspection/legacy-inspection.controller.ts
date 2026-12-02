import {
    Body,
    Controller,
    HttpException,
    Post,
    UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { EndpointName } from "src/common/constants/endpoint-name";
import { JwtAuthGuard } from "src/components/ec011.services-auth.modulocker.com.br/guards/jwt-auth.guard";
import { UserHasProfile } from "src/components/ec011.services-auth.modulocker.com.br/decorator/has-profile.decorator";
import { User } from "src/components/ec011.services-auth.modulocker.com.br/decorator/get-auth-user.decorator";
import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import {
    AccountTypes,
    AccountTypesNames,
} from "src/components/ec010.types.modulocker.com.br/account/account-types.enum";
import { AuditHttp, AuditOperation } from "src/components/ec022.audit-log.modulocker.com.br";
import {
    LegacyInspectionNotFoundError,
    LegacyInspectionService,
} from "src/common/services/delphi/legacy-inspection/legacy-inspection.service";
import {
    AdminTicketMcmError,
} from "src/common/services/delphi/app-bff/app-bff-admin-ticket.service";
import {
    LegacyInspectionOpenDto,
    LegacyInspectionOpenWhatsappDto,
} from "./types/legacy-inspection.dto";

const INSPECTION_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

enum InspectionOpenDestination {
    qrcode = 'QR',
    whatsapp = 'WhatsApp',
}

/**
 * @brief descrição do audit log da abertura para inspeção; o ticket não entra
 * @param destination
 * @returns
 */
const describeInspectionOpenAudit = (destination: InspectionOpenDestination) =>
    (req: any): string => {

        const dto: LegacyInspectionOpenWhatsappDto = req?.body ?? {};
        const recipient = destination === InspectionOpenDestination.whatsapp ? ` ${dto.name} (${dto.phone})` : '';

        const inspector = dto.guest != null
            ? `externo ${dto.guest.name} (${dto.guest.phone})`
            : `usuário ${dto.userId}`;

        return `Abertura para inspeção no legado: modulocker ${dto.serialNumber} box ${dto.tag} | ${inspector}`
            + ` | validade ${dto.expiresIntervalHours}h | destino ${destination}${recipient}`;
    };

/**
 * A abertura de box vazio para inspeção nos condomínios que ainda estão no
 * Delphi. O contrato é o do `inspection-open` do ews007, com um box só.
 *
 * A segurança mora aqui: `JwtAuthGuard`, `@UserHasProfile` e o escopo de
 * condomínio, que recorta o modulocker que o gestor pode abrir.
 */
@ApiTags("Inspeção no legado")
@Controller({ path: EndpointName.legacyInspection, version: '1' })
@UseGuards(JwtAuthGuard)
export class LegacyInspectionController {

    constructor(
        private readonly inspection: LegacyInspectionService,
    ) { }

    /** O escopo de leitura da sessão. Ver `LegacyDeliveryController.scopeOf`. */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    @Post('inspection-open')
    @ApiOperation({
        summary: "Abrir box para inspeção",
        description: "Emite o QR Code de abertura de box vazio para inspeção.",
    })
    @UserHasProfile(INSPECTION_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyInspectionTicket',
        entityIdFrom: 'body.serialNumber',
        description: describeInspectionOpenAudit(InspectionOpenDestination.qrcode),
        captureResponse: false,
    })
    async handleInspectionOpen(@User() user: IAuthUser, @Body() body: LegacyInspectionOpenDto) {

        return this.guard(async () =>
            this.inspection.open(body, user.id, this.scopeOf(user)));
    }

    @Post('inspection-open/whatsapp')
    @ApiOperation({
        summary: "Enviar o QR de inspeção por WhatsApp",
        description: "Envia ao destinatário o QR Code de abertura de box para inspeção.",
    })
    @UserHasProfile(INSPECTION_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyInspectionTicket',
        entityIdFrom: 'body.serialNumber',
        description: describeInspectionOpenAudit(InspectionOpenDestination.whatsapp),
        captureResponse: false,
    })
    async handleInspectionOpenWhatsapp(@User() user: IAuthUser, @Body() body: LegacyInspectionOpenWhatsappDto) {

        return this.guard(async () =>
            this.inspection.openByWhatsapp(body, body, user.id, this.scopeOf(user)));
    }

    /** Modulocker fora do escopo responde **404**, e não 403: ver o serviço. */
    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof LegacyInspectionNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof AdminTicketMcmError)
                throw new HttpException(error.message, 422);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
