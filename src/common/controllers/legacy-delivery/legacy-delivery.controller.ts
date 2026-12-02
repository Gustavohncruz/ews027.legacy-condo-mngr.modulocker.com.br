import {
    Body,
    Controller,
    Get,
    HttpException,
    Param,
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
import { LegacyFilterError } from "src/common/services/delphi/legacy-filter/legacy-filter";
import {
    LegacyDeliveryNotFoundError,
    LegacyDeliveryQueryService,
} from "src/common/services/delphi/legacy-delivery/legacy-delivery-query.service";
import {
    LegacyDeliveryActionsService,
    LegacyDeliveryNotPickableError,
    LegacyDeliveryOperator,
    LegacyDeliveryWithoutBoxError,
} from "src/common/services/delphi/legacy-delivery/legacy-delivery-actions.service";
import {
    BoxNotReleasedError,
    CancelNotAllowedError,
} from "src/common/services/delphi/app-bff/app-bff-delivery-cancel.service";
import {
    DeliveryNotFoundError,
    DeliveryNotRenewableError,
} from "src/common/services/delphi/app-bff/app-bff-delivery-renew.service";
import {
    AdminTicketBoxError,
    AdminTicketDeniedError,
    AdminTicketMcmError,
} from "src/common/services/delphi/app-bff/app-bff-admin-ticket.service";
import {
    LegacyDeliveryActionDto,
    LegacyDeliveryPickupExtendedWhatsappDto,
    LegacyDeliverySearchDto,
} from "./types/legacy-delivery-search.dto";
import { NormalizeBoxesDto } from "./types/normalizeBox.dto";

const DELIVERY_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/**
 * As encomendas dos condomínios que ainda estão no Delphi.
 *
 * O contrato é o do `delivery` do ews006 — `search`, `filters`, `details/:id` e
 * as quatro ações — para que a tela do console sirva condomínio migrado e
 * condomínio legado sem trocar de forma.
 *
 * **Toda a segurança mora aqui, do lado da plataforma**: o `JwtAuthGuard` lê a
 * sessão no Redis, o `@UserHasProfile` decide o perfil e o {@link scopeOf}
 * recorta os condomínios. O legado não é consultado sobre quem pode fazer o
 * quê — ele é o lugar onde a operação acontece.
 */
@ApiTags("Encomendas do legado")
@Controller({ path: EndpointName.legacyDelivery, version: '1' })
@UseGuards(JwtAuthGuard)
export class LegacyDeliveryController {

    constructor(
        private readonly query: LegacyDeliveryQueryService,
        private readonly actions: LegacyDeliveryActionsService,
    ) { }

    /**
     * O escopo de leitura da sessão: `undefined` é ausência de escopo
     * (backoffice), lista são os condomínios que o gestor administra.
     *
     * O `?? []` vem **depois** de checar o perfil, de propósito. Sessão de
     * gestor emitida antes do deploy que passou a gravar `condoIds` segue válida
     * no Redis até o TTL e chega sem o campo; lida como "sem escopo", ela
     * liberaria a base inteira sem erro, log ou exceção. Ausência do campo é
     * escopo vazio, não ausência de escopo.
     */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    private operatorOf(user: IAuthUser): LegacyDeliveryOperator {
        return { id: user.id, name: user.name };
    }

    @Get('filters')
    @ApiOperation({
        summary: "Filtros da listagem",
        description: "Atributos, operadores e ordenações que a busca aceita.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    async handleFilters() {

        return this.guard(async () => this.query.describeFilters());
    }

    /**
     * Busca e filtro das encomendas do legado. Subsume listagem e contagem:
     * `info.total` é a contagem do subconjunto filtrado.
     */
    @Post('search')
    @ApiOperation({
        summary: "Buscar encomendas",
        description: "Busca por texto, filtro por atributo, ordenação e paginação.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    async handleSearch(@User() user: IAuthUser, @Body() body: LegacyDeliverySearchDto) {

        return this.guard(async () => this.query.search(body, this.scopeOf(user)));
    }

    @Get('details/:id')
    @ApiOperation({
        summary: "Detalhe da encomenda",
        description: "A encomenda com a trilha de estados do legado.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    async handleDetails(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.query.findDetailed(id, this.scopeOf(user)));
    }

    @Post('action/:id/cancel')
    @ApiOperation({
        summary: "Cancelar encomenda",
        description: "Libera a caixa no equipamento e aborta a encomenda no legado.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Cancela a encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    })
    async handleCancel(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => ({
            results: [await this.actions.cancel(id, this.operatorOf(user), this.scopeOf(user))],
        }));
    }

    @Post('action/mcm/:snmcm/normalize-box')
    @ApiOperation({
        summary: "Normalizar boxes do equipamento",
        description: "Enfileira o comando 7 e encerra locações e transações abertas para os boxes informados ou todos do MCM.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Normaliza boxes do equipamento ${req?.params?.snmcm} no legado`,
        entityIdFrom: 'params.snmcm',
        captureResponse: true,
    })
    async normalizeBox( @Param('snmcm') snmcm: string, @Body() body?: NormalizeBoxesDto,) {
        return this.guard(async () =>
            this.actions.normalizeBox(snmcm, body),
        );
    }

    @Post('action/:id/renew')
    @ApiOperation({
        summary: "Renovar o prazo",
        description: "Enfileira a renovação no legado; quem efetiva é o serviço de fila do Delphi.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Renova o prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    })
    async handleRenew(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Body() body: LegacyDeliveryActionDto,
    ) {

        return this.guard(async () => ({
            results: [await this.actions.renew(
                id, this.operatorOf(user), this.scopeOf(user), body?.notes,
            )],
        }));
    }

    @Post('action/:id/collect')
    @ApiOperation({
        summary: "Coletar encomenda",
        description: "Emite o QR Code de coleta para o gestor apresentar ao armário.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Libera a coleta da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    })
    async handleCollect(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () =>
            this.actions.collect(id, this.operatorOf(user), this.scopeOf(user)));
    }

    @Post('action/:id/append')
    @ApiOperation({
        summary: "Adicionar item",
        description: "Emite o QR Code de adição de item à encomenda já aberta.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Anexa volume à encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    })
    async handleAppend(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () =>
            this.actions.append(id, this.operatorOf(user), this.scopeOf(user)));
    }

    @Post('action/:id/pickup-extended')
    @ApiOperation({
        summary: "Retirar encomenda vencida",
        description: "Emite o QR Code binário de retirada com extensão de prazo.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Gera o QR de retirada com extensão de prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: false,
    })
    async handlePickupExtended(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () =>
            this.actions.pickupExtended(id, this.scopeOf(user)));
    }

    @Post('action/:id/pickup-extended/whatsapp')
    @ApiOperation({
        summary: "Enviar o QR de retirada por WhatsApp",
        description: "Envia ao destinatário o QR Code de retirada com extensão de prazo.",
    })
    @UserHasProfile(DELIVERY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyDelivery',
        description: (req) => `Envia por WhatsApp a ${req?.body?.name} (${req?.body?.phone}) o QR de retirada com extensão de prazo da encomenda ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
        captureResponse: true,
    })
    async handlePickupExtendedWhatsapp(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Body() body: LegacyDeliveryPickupExtendedWhatsappDto,
    ) {

        return this.guard(async () =>
            this.actions.pickupExtendedByWhatsapp(id, body, this.scopeOf(user)));
    }

    /**
     * A tradução de erro do domínio para HTTP, num lugar só.
     *
     * Encomenda fora do escopo responde **404**, e não 403: distinguir as duas
     * confirmaria a existência do uuid para quem varre. Recusa do equipamento é
     * **502** — a requisição estava certa, quem não atendeu foi o armário.
     */
    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof LegacyFilterError)
                throw new HttpException(error.message, 400);

            if (error instanceof LegacyDeliveryNotFoundError
                || error instanceof DeliveryNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof DeliveryNotRenewableError)
                throw new HttpException(error.message, 409);

            if (error instanceof LegacyDeliveryWithoutBoxError
                || error instanceof AdminTicketBoxError)
                throw new HttpException(error.message, 409);

            if (error instanceof BoxNotReleasedError)
                throw new HttpException(error.message, 502);

            if (error instanceof CancelNotAllowedError
                || error instanceof LegacyDeliveryNotPickableError
                || error instanceof AdminTicketDeniedError
                || error instanceof AdminTicketMcmError)
                throw new HttpException(error.message, 422);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
