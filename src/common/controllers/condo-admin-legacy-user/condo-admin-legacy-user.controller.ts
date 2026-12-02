import {
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Put,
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
import { UserRemoveRequestError } from "src/common/services/delphi/app-bff/app-bff-user-remove.service";
import { CondoAdminLegacyUserService } from "src/common/services/delphi/condo-admin/condo-admin-legacy-user.service";
import { CondoAdminUserNotFoundError } from "src/common/services/delphi/condo-admin/condo-admin-user-query.service";
import { CondoAdminUserRefusedError } from "src/common/services/delphi/condo-admin/condo-admin-user-command.service";
import { CondoAdminUserConflictError } from "src/common/services/delphi/condo-admin/condo-admin-user-access.service";
import { CondoAdminLegacyUserDto } from "./types/condo-admin-legacy-user.dto";
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from "../frontend-cad-user/type/frontend-cad-user.dto";

const CONDO_ADMIN_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/** Ver o `scopeOf` do `CondoAdminUserController`. */
function scopeOf(user: IAuthUser): string[] | undefined {

    return user.accountType === AccountTypes.condomanager
        ? (user.condoIds ?? [])
        : undefined;
}

/** Fora do escopo responde **404**, e não 403, como no `CondoAdminUserController`. */
async function guard<T>(operation: () => Promise<T>): Promise<T> {

    try {

        return await operation();

    } catch (error) {

        if (error instanceof UserRemoveRequestError) throw new HttpException(error.message, 400);

        if (error instanceof CondoAdminUserNotFoundError) throw new HttpException(error.message, 404);

        if (error instanceof CondoAdminUserRefusedError) throw new HttpException(error.message, 422);

        if (error instanceof CondoAdminUserConflictError) throw new HttpException(error.message, 409);

        if (error instanceof HttpException) throw error;

        throw new HttpException(
            error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
        );
    }
}

/**
 * Os complementos dos condomínios que só existem no Delphi, para a tela de
 * cadastro de moradores. O condomínio é o `IDINSTALL`.
 */
@ApiTags("Moradores do legado")
@Controller({ path: EndpointName.condoAdminLegacyCondos, version: '1' })
@UseGuards(JwtAuthGuard)
export class CondoAdminLegacyCondoController {

    constructor(private readonly users: CondoAdminLegacyUserService) { }

    @Get(':condoId/kinds')
    @ApiOperation({
        summary: "Complementos do condomínio",
        description: "Torre, apartamento: os tipos dos modulockers do condomínio, com os valores do padrão quando houver.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyCondo',
        description: (req) => `Lista os complementos do condomínio ${req?.params?.condoId} no legado`,
        entityIdFrom: 'params.condoId',
    })
    async handleKinds(@User() user: IAuthUser, @Param('condoId', ParseIntPipe) condoId: number) {

        return guard(async () => this.users.listKinds(condoId, scopeOf(user)));
    }
}

/**
 * O cadastro de moradores nos condomínios que só existem no Delphi. O morador
 * é o `IDUSUARIO`: uma linha por pessoa e unidade, como o legado guarda.
 */
@ApiTags("Moradores do legado")
@Controller({ path: EndpointName.condoAdminLegacyUsers, version: '1' })
@UseGuards(JwtAuthGuard)
@UseInterceptors(ModulockerSyncNotifyInterceptor)
export class CondoAdminLegacyUserController {

    constructor(private readonly users: CondoAdminLegacyUserService) { }

    @Post()
    @ApiOperation({
        summary: "Cadastrar morador",
        description: "Coloca o morador em todos os modulockers do condomínio. A mesma pessoa removida da mesma unidade é reativada; ativa, é conflito.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyResident',
        description: (req) => `Cadastra o telefone ${req?.body?.phone} no condomínio ${req?.body?.condoId} do legado`,
        captureResponse: true,
    })
    async handleCreate(@User() user: IAuthUser, @Body() body: CondoAdminLegacyUserDto) {

        return guard(async () => this.users.create(body, scopeOf(user)));
    }

    @Put(':id')
    @ApiOperation({
        summary: "Alterar morador",
        description: "Nome e complementos naquele condomínio. O telefone não muda; complemento que não veio fica como está.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyResident',
        description: (req) => `Altera o morador ${req?.params?.id} no condomínio ${req?.body?.condoId} do legado`,
        entityIdFrom: 'params.id',
    })
    async handleUpdate(
        @User() user: IAuthUser,
        @Param('id', ParseIntPipe) id: number,
        @Body() body: CondoAdminLegacyUserDto,
    ) {

        return guard(async () => this.users.update(id, body, scopeOf(user)));
    }

    @Delete(':id')
    @ApiOperation({
        summary: "Remover morador",
        description: "Remoção lógica: o vínculo com os modulockers do condomínio fica removido; o cadastro continua.",
    })
    @ApiQuery({ name: 'condoId', required: true })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.REMOVE,
        entity: 'LegacyResident',
        description: (req) => `Remove o morador ${req?.params?.id} do condomínio ${req?.query?.condoId} do legado`,
        entityIdFrom: 'params.id',
    })
    async handleRemove(
        @User() user: IAuthUser,
        @Param('id', ParseIntPipe) id: number,
        @Query('condoId', ParseIntPipe) condoId: number,
    ) {

        return guard(async () => {
            await this.users.remove(id, condoId, scopeOf(user));
            return { removed: true };
        });
    }

    @Get()
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyResident',
        description: () => 'Lista os usuários do legado conforme filtros informados',
    })
    findAll(@Query() query: FilterUsuarioDto) {
        return this.users.findAll(query);
    }

    @Get('lookups/mcms')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyMcm',
        description: () => 'Lista os MCMs ativos no legado',
    })
    listMcmsAtivos() {
        return this.users.listMcmsAtivos();
    }

    @Get('lookups/mcms/:idMcm/complementos')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyMcmComplement',
        description: (req) => `Lista os complementos configurados para o MCM ${req?.params?.idMcm}`,
        entityIdFrom: 'params.idMcm',
    })
    getComplementosConfigMcm(@Param('idMcm', ParseIntPipe) idMcm: number) {
        return this.users.getComplementosConfigMcm(idMcm);
    }

    @Get('lookups/status')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyUserStatus',
        description: () => 'Lista os status de usuário disponíveis no legado',
    })
    listStatusUsuario() {
        return this.users.listStatusUsuario();
    }

    @Get(':id')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.READ,
        entity: 'LegacyResident',
        description: (req) => `Consulta os detalhes do usuário ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.users.findOne(id);
    }

    @Post('user')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyResident',
        description: (req) => `Cria usuário no legado (${req?.body?.nome ?? req?.body?.email ?? 'sem identificação'})`,
        captureResponse: true,
    })
    create(@Body() dto: CreateUsuarioDto) {
        return this.users.create2(dto);
    }

    @Patch(':id')
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyResident',
        description: (req) => `Atualiza parcialmente o usuário ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateUsuarioDto,
    ) {
        return this.users.update2(id, dto);
    }
}
