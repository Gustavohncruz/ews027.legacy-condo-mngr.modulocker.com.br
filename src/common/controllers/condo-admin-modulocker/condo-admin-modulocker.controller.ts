import {
    Body,
    Controller,
    Delete,
    Get,
    HttpException,
    Param,
    Patch,
    Post,
    UseGuards,
    UseInterceptors,
} from "@nestjs/common";
import { ModulockerSyncNotifyInterceptor } from "src/common/interceptors/modulocker-sync-notify.interceptor";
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
    CondoAdminModulockerNotFoundError,
    CondoAdminModulockerRefusedError,
    CondoAdminModulockerUsersSendService,
} from "src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service";
import {
    CondoAdminBusinessModelConflictError,
    CondoAdminBusinessModelNotFoundError,
    CondoAdminBusinessModelRefusedError,
    CondoAdminBusinessModelService,
} from "src/common/services/delphi/condo-admin/condo-admin-business-model.service";
import {
    CondoAdminBusinessModelCreateDto,
    CondoAdminBusinessModelUpdateDto,
} from "./types/condo-admin-business-model.dto";

const CONDO_ADMIN_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/**
 * Os modulockers dos condomínios que ainda estão no Delphi, para a gestão do
 * condomínio — o que o MCMManut fazia pelo menu do equipamento.
 *
 * O escopo vem da sessão, como no `legacy-delivery`: o gestor só alcança os
 * modulockers dos condomínios que administra.
 */
@ApiTags("Modulockers do legado")
@Controller({ path: EndpointName.condoAdminModulockers, version: '1' })
@UseGuards(JwtAuthGuard)
@UseInterceptors(ModulockerSyncNotifyInterceptor)
export class CondoAdminModulockerController {

    constructor(
        private readonly usersSend: CondoAdminModulockerUsersSendService,
        private readonly businessModel: CondoAdminBusinessModelService,
    ) { }

    /** Ver o `scopeOf` do `CondoAdminUserController`. */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    @Get(':id/users/send')
    @ApiOperation({
        summary: "Andamento do envio de usuários",
        description: "Onde está o último envio da lista de usuários a este modulocker, até a confirmação do equipamento.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleUsersSendStatus(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.usersSend.status(id, this.scopeOf(user)));
    }

    @Post(':id/users/send')
    @ApiOperation({
        summary: "Forçar o envio de usuários",
        description: "Pede ao modulocker que baixe de novo a lista inteira de usuários. O andamento vem na resposta e no GET.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyModulocker',
        description: (req) => `Força o envio de usuários ao modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    })
    async handleUsersSend(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.usersSend.send(id, this.scopeOf(user)));
    }

    @Get(':id/business-model')
    @ApiOperation({
        summary: "Business model do modulocker",
        description: "Os parâmetros de operação e se a última alteração chegou ao equipamento.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleBusinessModel(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.businessModel.find(id, this.scopeOf(user)));
    }

    @Post(':id/business-model')
    @ApiOperation({
        summary: "Criar parâmetro",
        description: "Acrescenta uma chave ao business model e avisa o modulocker.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Cria o parâmetro ${req?.body?.key} no modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    })
    async handleBusinessModelCreate(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Body() body: CondoAdminBusinessModelCreateDto,
    ) {

        return this.guard(async () => this.businessModel.create(id, body, this.scopeOf(user)));
    }

    @Post(':id/business-model/send')
    @ApiOperation({
        summary: "Reenviar o business model",
        description: "Pede de novo ao modulocker que baixe os parâmetros, sem alterar nada.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.ACTION,
        entity: 'LegacyBusinessModel',
        description: (req) => `Reenvia o business model ao modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    })
    async handleBusinessModelSend(@User() user: IAuthUser, @Param('id') id: string) {

        return this.guard(async () => this.businessModel.send(id, this.scopeOf(user)));
    }

    @Patch(':id/business-model/:key')
    @ApiOperation({
        summary: "Alterar parâmetro",
        description: "Troca o valor de uma chave e avisa o modulocker.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Altera o parâmetro ${req?.params?.key} do modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    })
    async handleBusinessModelUpdate(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Param('key') key: string,
        @Body() body: CondoAdminBusinessModelUpdateDto,
    ) {

        return this.guard(async () => this.businessModel.update(id, key, body?.value, this.scopeOf(user)));
    }

    @Delete(':id/business-model/:key')
    @ApiOperation({
        summary: "Remover parâmetro",
        description: "Tira uma chave do business model e avisa o modulocker.",
    })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    @AuditHttp({
        operation: AuditOperation.REMOVE,
        entity: 'LegacyBusinessModel',
        description: (req) => `Remove o parâmetro ${req?.params?.key} do modulocker ${req?.params?.id}`,
        entityIdFrom: 'params.id',
    })
    async handleBusinessModelRemove(
        @User() user: IAuthUser,
        @Param('id') id: string,
        @Param('key') key: string,
    ) {

        return this.guard(async () => this.businessModel.remove(id, key, this.scopeOf(user)));
    }

    /** Fora do escopo responde **404**, e não 403 — ver o `CondoAdminUserController`. */
    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof CondoAdminModulockerNotFoundError
                || error instanceof CondoAdminBusinessModelNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof CondoAdminBusinessModelConflictError)
                throw new HttpException(error.message, 409);

            if (error instanceof CondoAdminModulockerRefusedError
                || error instanceof CondoAdminBusinessModelRefusedError)
                throw new HttpException(error.message, 422);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
