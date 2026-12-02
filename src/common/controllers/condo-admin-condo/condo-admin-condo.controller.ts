import {
    Body,
    Controller,
    Get,
    HttpException,
    Param,
    Patch,
    Query,
    UseGuards,
} from "@nestjs/common";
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
import {
    CondoAdminCondoNotFoundError,
    CondoAdminCondoRefusedError,
    CondoAdminCondoService,
} from "src/common/services/delphi/condo-admin/condo-admin-condo.service";
import {
    CondoAdminCondoUpdateDto,
    CondoAdminModulockerUpdateDto,
} from "./types/condo-admin-condo.dto";

const CONDO_ADMIN_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/**
 * O cadastro dos condomínios que ainda estão no Delphi — o que o MCMManut
 * edita na ficha do modulocker, mais as coordenadas.
 *
 * O escopo vem da sessão, como no `legacy-delivery`: o gestor só alcança os
 * condomínios que administra.
 */
@ApiTags("Condomínios do legado")
@Controller({ path: EndpointName.condoAdminCondos, version: '1' })
@UseGuards(JwtAuthGuard)
export class CondoAdminCondoController {

    constructor(
        private readonly condos: CondoAdminCondoService,
    ) { }

    /** Ver o `scopeOf` do `CondoAdminUserController`. */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    @Get('cities')
    @ApiOperation({ summary: "Cidades", description: "As cidades que o endereço do modulocker aceita." })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleCities() {

        return this.guard(async () => this.condos.cities());
    }

    @Get()
    @ApiOperation({
        summary: "Buscar condomínios",
        description: "Busca por nome, site, razão social ou CNPJ, paginada.",
    })
    @ApiQuery({ name: 'search', required: false })
    @ApiQuery({ name: 'offset', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleSearch(
        @User() user: IAuthUser,
        @Query('search') search?: string,
        @Query('offset') offset?: string,
        @Query('limit') limit?: string,
    ) {

        return this.guard(async () => this.condos.search(
            { search, offset: Number(offset), limit: Number(limit) },
            this.scopeOf(user),
        ));
    }

    @Get(':id')
    @ApiOperation({
        summary: "Detalhe do condomínio",
        description: "Condomínio, proprietário e modulockers com endereço e coordenadas.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleDetails(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.condos.find(id, this.scopeOf(user)));
    }

    @Patch(':id')
    @ApiOperation({
        summary: "Alterar condomínio",
        description: "Alteração parcial de site, nome, razão social e CNPJ.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyCondo',
        description: (req) => `Altera o condomínio ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleUpdate(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Body() body: CondoAdminCondoUpdateDto,
    ) {

        return this.guard(async () => {
            await this.condos.updateCondo(id, body, this.scopeOf(user));
            return this.condos.find(id, this.scopeOf(user));
        });
    }

    @Patch(':id/modulockers/:modulockerId')
    @ApiOperation({
        summary: "Alterar modulocker do condomínio",
        description: "Alteração parcial da ficha do modulocker, do endereço e das coordenadas.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyModulocker',
        description: (req) => `Altera o modulocker ${req?.params?.modulockerId} do condomínio ${req?.params?.id}`,
        entityIdFrom: 'params.modulockerId',
    })
    async handleModulockerUpdate(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Param('modulockerId') modulockerId: string,
        @Body() body: CondoAdminModulockerUpdateDto,
    ) {

        return this.guard(async () => {
            await this.condos.updateModulocker(id, modulockerId, body, this.scopeOf(user));
            return this.condos.find(id, this.scopeOf(user));
        });
    }

    /** Fora do escopo responde **404**, e não 403 — ver o `CondoAdminUserController`. */
    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof CondoAdminCondoNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof CondoAdminCondoRefusedError)
                throw new HttpException(error.message, 422);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
