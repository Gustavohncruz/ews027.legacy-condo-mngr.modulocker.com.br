import {
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
    UseInterceptors,
} from "@nestjs/common";
import { ModulockerSyncNotifyInterceptor } from "src/common/interceptors/modulocker-sync-notify.interceptor";
import { ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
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
    CondoAdminUserNotFoundError,
    CondoAdminUserQueryService,
} from "src/common/services/delphi/condo-admin/condo-admin-user-query.service";
import {
    CondoAdminUserCommandService,
    CondoAdminUserRefusedError,
} from "src/common/services/delphi/condo-admin/condo-admin-user-command.service";
import {
    CondoAdminUserAccessService,
    CondoAdminUserConflictError,
} from "src/common/services/delphi/condo-admin/condo-admin-user-access.service";
import { UserRemoveRequestError } from "src/common/services/delphi/app-bff/app-bff-user-remove.service";
import { LegacyDeliverySearchDto } from "../legacy-delivery/types/legacy-delivery-search.dto";
import {
    CondoAdminUserBlockDto,
    CondoAdminUserInviteDto,
    CondoAdminUserPendingDecideDto,
    CondoAdminUserPendingQueryDto,
    CondoAdminUserUpdateDto,
} from "./types/condo-admin-user.dto";

const CONDO_ADMIN_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/**
 * Os moradores dos condomínios que ainda estão no Delphi, para a gestão do
 * condomínio — o que o `ModulockerRestFront` servia em `UserSearch`,
 * `ClientUser` e `clientUserFromAdmFront`.
 *
 * O corpo da busca é o mesmo do `legacy-delivery`: a tela monta os dois do
 * mesmo jeito.
 *
 * O escopo vem da sessão, como no `legacy-delivery`: o gestor vê os moradores
 * dos condomínios que administra, e só os vínculos deles com esses
 * condomínios.
 */
@ApiTags("Moradores do legado")
@Controller({ path: EndpointName.condoAdminUsers, version: '1' })
@UseGuards(JwtAuthGuard)
@UseInterceptors(ModulockerSyncNotifyInterceptor)
export class CondoAdminUserController {

    constructor(
        private readonly query: CondoAdminUserQueryService,
        private readonly commands: CondoAdminUserCommandService,
        private readonly access: CondoAdminUserAccessService,
    ) { }

    /**
     * `undefined` é ausência de escopo (backoffice); lista são os condomínios
     * que o gestor administra. Ausência de `condoIds` na sessão do gestor é
     * escopo vazio — ver o `scopeOf` do `LegacyDeliveryController`.
     */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    @Get('filters')
    @ApiOperation({ summary: "Filtros da listagem" })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleFilters() {

        return this.guard(async () => this.query.describeFilters());
    }

    /** Um item por morador e modulocker em que ele está. */
    @Post('search')
    @ApiOperation({
        summary: "Buscar moradores",
        description: "Busca por nome, telefone ou CPF, filtro por atributo, ordenação e paginação.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleSearch(@User() user: IAuthUser, @Body() body: LegacyDeliverySearchDto) {

        return this.guard(async () => this.query.search(body, this.scopeOf(user)));
    }

    @Get('details/:id')
    @ApiOperation({
        summary: "Detalhe do morador",
        description: "Cadastro, modulockers, complementos e se a última alteração chegou a cada modulocker.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleDetails(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.query.findDetailed(id, this.scopeOf(user)));
    }

    @Post()
    @ApiOperation({
        summary: "Convidar morador",
        description: "Coloca o morador nos modulockers pelo telefone; ele ativa o cadastro pelo app.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyResident',
        description: (req) => `Convida o telefone ${req?.body?.phone} no legado`,
        captureResponse: true,
    })
    async handleInvite(@User() user: IAuthUser, @Body() body: CondoAdminUserInviteDto) {

        return this.guard(async () => this.commands.invite(body, this.scopeOf(user)));
    }

    @Patch(':id')
    @ApiOperation({
        summary: "Alterar morador",
        description: "Alteração parcial do cadastro e dos complementos; avisa os modulockers.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyResident',
        description: (req) => `Altera o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleUpdate(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Body() body: CondoAdminUserUpdateDto,
    ) {

        return this.guard(async () => {
            await this.commands.update(id, body, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }

    @Delete(':id')
    @ApiOperation({
        summary: "Remover morador",
        description: "Tira o morador de um modulocker, ou de todos os do escopo; o cadastro continua.",
    })
    @ApiQuery({ name: 'modulockerId', required: false })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.REMOVE,
        entity: 'LegacyResident',
        description: (req) => `Remove o morador ${req?.params?.id} do legado`,
        entityIdFrom: 'params.id',
    })
    async handleRemove(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Query('modulockerId') modulockerId?: string,
    ) {

        return this.guard(async () => {
            await this.commands.remove(id, modulockerId, this.scopeOf(user));
            return { removed: true };
        });
    }

    @Post(':id/send')
    @ApiOperation({
        summary: "Reenviar morador aos modulockers",
        description: "Pede de novo o envio, sem alterar o cadastro. O andamento aparece no detalhe.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Reenvia o morador ${req?.params?.id} aos modulockers`,
        entityIdFrom: 'params.id',
    })
    async handleSend(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => {
            await this.commands.send(id, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }

    /** Um item por morador, juntando os modulockers do condomínio em que ele espera. */
    @Get('pending')
    @ApiOperation({
        summary: "Moradores aguardando o síndico",
        description: "Os que esperam aprovação (estado 4) ou estão bloqueados (estado 3) no condomínio, como a lista do app.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyResident',
        description: (req) => `Lista os moradores pendentes do condomínio ${req?.query?.condoId} no legado`,
        entityIdFrom: 'query.condoId',
    })
    async handlePending(@User() user: IAuthUser, @Query() query: CondoAdminUserPendingQueryDto) {

        return this.guard(async () => this.access.listPending(query.condoId, this.scopeOf(user)));
    }

    @Post('pending/decide')
    @ApiOperation({
        summary: "Aprovar ou recusar morador pendente",
        description: "A mesma decisão do app. Recusar apaga o morador do legado, a conta inteira.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `${req?.body?.approve ? 'Aprova' : 'Recusa'} o morador ${req?.body?.userId} no legado`,
        entityIdFrom: 'body.userId',
        captureResponse: true,
    })
    async handlePendingDecide(@User() user: IAuthUser, @Body() body: CondoAdminUserPendingDecideDto) {

        return this.guard(async () =>
            this.access.decide(body.condoId, body.userId, body.approve, this.scopeOf(user)));
    }

    @Post(':id/block')
    @ApiOperation({
        summary: "Bloquear morador",
        description: "O mesmo bloqueio do app: alcança a conta no legado, e não só o condomínio informado.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Bloqueia o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleBlock(@User() user: IAuthUser, @Param('id') id: string, @Body() body: CondoAdminUserBlockDto) {

        return this.guard(async () => {
            await this.access.setBlocked(id, body.condoId, true, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }

    @Post(':id/unblock')
    @ApiOperation({
        summary: "Desbloquear morador",
        description: "O mesmo desbloqueio do app: o morador volta a entrar e os vínculos suspensos voltam a valer.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyResident',
        description: (req) => `Desbloqueia o morador ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleUnblock(@User() user: IAuthUser, @Param('id') id: string, @Body() body: CondoAdminUserBlockDto) {

        return this.guard(async () => {
            await this.access.setBlocked(id, body.condoId, false, this.scopeOf(user));
            return this.query.findDetailed(id, this.scopeOf(user));
        });
    }

    /**
     * Fora do escopo responde **404**, e não 403: distinguir as duas
     * confirmaria a existência do uuid para quem varre.
     */
    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof LegacyFilterError || error instanceof UserRemoveRequestError)
                throw new HttpException(error.message, 400);

            if (error instanceof CondoAdminUserNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof CondoAdminUserRefusedError)
                throw new HttpException(error.message, 422);

            if (error instanceof CondoAdminUserConflictError)
                throw new HttpException(error.message, 409);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
