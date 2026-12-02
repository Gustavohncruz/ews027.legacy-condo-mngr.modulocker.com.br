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
import { AccountTypesNames } from "src/components/ec010.types.modulocker.com.br/account/account-types.enum";
import { AuditHttp, AuditOperation } from "src/components/ec022.audit-log.modulocker.com.br";
import {
    RegistryCatalogNotFoundError,
    RegistryCatalogService,
} from "src/common/services/delphi/condo-admin-registry/registry-catalog.service";
import {
    RegistryModulockerNotFoundError,
    RegistryQueryService,
} from "src/common/services/delphi/condo-admin-registry/registry-query.service";
import {
    RegistryCommandService,
    RegistryConflictError,
    RegistryRefusedError,
} from "src/common/services/delphi/condo-admin-registry/registry-command.service";
import { RegistryDeviceService } from "src/common/services/delphi/condo-admin-registry/registry-device.service";
import {
    RegistryAddressDto,
    RegistryBoxDto,
    RegistryBoxesDto,
    RegistryComplementTypeDto,
    RegistryComplementTypeOrderDto,
    RegistryComplementTypeReplaceDto,
    RegistryDeliverySettingsDto,
    RegistryModulockerDto,
    RegistryModuleDto,
    RegistryNewModuleDto,
    RegistryNewModulockerDto,
    RegistryOwnerDto,
    RegistryParameterDto,
} from "./types/condo-admin-registry.dto";

const REGISTRY_PROFILES = {
    profiles: [AccountTypesNames.backoffice],
    message: 'Acesso restrito ao backoffice',
};

/** A auditoria de cada escrita, pelo modulocker do caminho. */
const audited = (entity: string, what: string) => AuditHttp({
    operation: AuditOperation.UPDATE,
    entity,
    description: (req) => `${what} do modulocker ${req?.params?.id} no legado`,
    entityIdFrom: 'params.id',
});

/**
 * A manutenção do cadastro legado — condomínio, modulocker, armários e
 * parâmetros — com as regras do MCMManut (`TfrmModulocker`), para que ele
 * possa ser desligado.
 *
 * É ferramenta interna: só o backoffice alcança, e sem recorte de escopo.
 */
@ApiTags("Cadastro do legado")
@Controller({ path: EndpointName.condoAdminRegistry, version: '1' })
@UseGuards(JwtAuthGuard)
@UseInterceptors(ModulockerSyncNotifyInterceptor)
export class CondoAdminRegistryController {

    constructor(
        private readonly catalogs: RegistryCatalogService,
        private readonly query: RegistryQueryService,
        private readonly commands: RegistryCommandService,
        private readonly device: RegistryDeviceService,
    ) { }

    @Get('catalogs/:name')
    @ApiOperation({
        summary: "Catálogo da ficha",
        description: "As listas dos combos do cadastro: cidades, UFs, integradores, status, parceiros, "
            + "modalidades, tipos de contrato e de portaria, tipos de complemento, modelos de armário, "
            + "parâmetros e tamanhos de porta, e as listas fixas de entregador, sirene, tipo de entrega e sim/não.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleCatalog(@Param('name') name: string) {

        return this.guard(async () => this.catalogs.read(name));
    }

    @Get('modulockers')
    @ApiOperation({
        summary: "Pesquisar modulockers",
        description: "A aba Pesquisa do MCMManut: por número do modulocker, descrição, cidade ou UF.",
    })
    @ApiQuery({ name: 'search', required: false })
    @ApiQuery({ name: 'offset', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleSearch(
        @Query('search') search?: string,
        @Query('offset') offset?: string,
        @Query('limit') limit?: string,
    ) {

        return this.guard(async () => this.query.search({
            search,
            offset: Number(offset),
            limit: Number(limit),
        }));
    }

    @Post('modulockers')
    @ApiOperation({
        summary: "Incluir modulocker",
        description: "O Incluir e o Salvar do MCMManut numa transação: endereço, owner, condomínio, modulocker com "
            + "o número de série do form, tipos de complemento, armários, parâmetros, grupos, usuário automático e "
            + "os parâmetros operacionais do modulocker-modelo. Devolve a ficha.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyRegistryModulocker',
        description: (req) => `Inclui o modulocker ${req?.body?.razaoSocial ?? ''} no legado`,
    })
    async handleCreate(@Body() body: RegistryNewModulockerDto) {

        return this.guard(async () => this.query.find(await this.commands.createModulocker(body)));
    }

    @Get('modulockers/:id')
    @ApiOperation({
        summary: "Ficha do modulocker",
        description: "Owner, endereço, instalação, ficha, combos de entrega, tipos de complemento, grupos, "
            + "armários e portas — o que o MCMManut carrega ao abrir o modulocker.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleDetails(@Param('id') id: string) {

        return this.guard(async () => this.query.find(id));
    }

    @Patch('modulockers/:id')
    @ApiOperation({
        summary: "Alterar a ficha",
        description: "Os campos do painel do MCMManut. A descrição propaga para unidades lógicas e grupos; "
            + "a validade grava também VALIDITY ADD USER TOKEN.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryModulocker', 'Altera a ficha')
    async handleUpdate(@Param('id') id: string, @Body() body: RegistryModulockerDto) {

        return this.guard(async () => {
            await this.commands.updateModulocker(id, body);
            return this.query.find(id);
        });
    }

    @Patch('modulockers/:id/owner')
    @ApiOperation({ summary: "Alterar o owner", description: "Razão social e CNPJ." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryOwner', 'Altera o owner')
    async handleOwner(@Param('id') id: string, @Body() body: RegistryOwnerDto) {

        return this.guard(async () => {
            await this.commands.updateOwner(id, body);
            return this.query.find(id);
        });
    }

    @Patch('modulockers/:id/address')
    @ApiOperation({ summary: "Alterar o endereço", description: "O endereço do modulocker, que é o que o MCMManut edita." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryAddress', 'Altera o endereço')
    async handleAddress(@Param('id') id: string, @Body() body: RegistryAddressDto) {

        return this.guard(async () => {
            await this.commands.updateAddress(id, body);
            return this.query.find(id);
        });
    }

    @Post('modulockers/:id/complement-types')
    @ApiOperation({ summary: "Incluir tipo de complemento", description: "Entra no fim da ordem; tipo repetido é 409." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryComplementType', 'Inclui tipo de complemento')
    async handleAddComplementType(@Param('id') id: string, @Body() body: RegistryComplementTypeDto) {

        return this.guard(async () => {
            await this.commands.addComplementType(id, body.typeId);
            return this.query.find(id);
        });
    }

    @Put('modulockers/:id/complement-types/order')
    @ApiOperation({ summary: "Reordenar tipos de complemento", description: "A lista com todos os tipos, na ordem nova." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryComplementType', 'Reordena os tipos de complemento')
    async handleOrderComplementTypes(@Param('id') id: string, @Body() body: RegistryComplementTypeOrderDto) {

        return this.guard(async () => {
            await this.commands.reorderComplementTypes(id, body.typeIds);
            return this.query.find(id);
        });
    }

    @Put('modulockers/:id/complement-types/:typeId')
    @ApiOperation({ summary: "Trocar tipo de complemento", description: "Troca o tipo e mantém a ordem." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryComplementType', 'Troca tipo de complemento')
    async handleReplaceComplementType(
        @Param('id') id: string,
        @Param('typeId', ParseIntPipe) typeId: number,
        @Body() body: RegistryComplementTypeReplaceDto,
    ) {

        return this.guard(async () => {
            await this.commands.replaceComplementType(id, typeId, body.newTypeId);
            return this.query.find(id);
        });
    }

    @Delete('modulockers/:id/complement-types/:typeId')
    @ApiOperation({ summary: "Excluir tipo de complemento", description: "Os tipos que vinham depois sobem uma posição." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryComplementType', 'Exclui tipo de complemento')
    async handleDeleteComplementType(@Param('id') id: string, @Param('typeId', ParseIntPipe) typeId: number) {

        return this.guard(async () => {
            await this.commands.deleteComplementType(id, typeId);
            return this.query.find(id);
        });
    }

    @Put('modulockers/:id/delivery-settings')
    @ApiOperation({
        summary: "Combos de entrega",
        description: "Modo de entrega, sirene, tipo de entrega e QR Code; a chave que faltar é criada.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryDeliverySettings', 'Altera os combos de entrega')
    async handleDeliverySettings(@Param('id') id: string, @Body() body: RegistryDeliverySettingsDto) {

        return this.guard(async () => {
            await this.commands.updateDeliverySettings(id, body);
            return this.query.find(id);
        });
    }

    @Post('modulockers/:id/modules')
    @ApiOperation({
        summary: "Incluir armário",
        description: "O Incluir módulo do MCMManut: o armário do modelo, a unidade lógica dele e uma porta por "
            + "detalhe do modelo, com as TAGs seguintes às do modulocker e a controladora em 255.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.CREATE,
        entity: 'LegacyRegistryModule',
        description: (req) => `Inclui armário no modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleAddModule(@Param('id') id: string, @Body() body: RegistryNewModuleDto) {

        return this.guard(async () => {
            await this.commands.addModule(id, body);
            return this.query.find(id);
        });
    }

    @Patch('modulockers/:id/modules/:moduleId')
    @ApiOperation({ summary: "Alterar armário", description: "Descrição e endereço do bridge." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryModule', 'Altera armário')
    async handleModule(
        @Param('id') id: string,
        @Param('moduleId', ParseIntPipe) moduleId: number,
        @Body() body: RegistryModuleDto,
    ) {

        return this.guard(async () => {
            await this.commands.updateModule(id, moduleId, body);
            return this.query.find(id);
        });
    }

    @Patch('modulockers/:id/boxes')
    @ApiOperation({ summary: "Alterar portas em lote", description: "Cadeirante, reservado e térmico de várias portas." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryBox', 'Altera portas')
    async handleBoxes(@Param('id') id: string, @Body() body: RegistryBoxesDto) {

        return this.guard(async () => {
            await this.commands.updateBoxes(id, body.boxes);
            return this.query.find(id);
        });
    }

    @Patch('modulockers/:id/boxes/:tag')
    @ApiOperation({ summary: "Alterar porta", description: "Cadeirante, reservado e térmico de uma porta." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryBox', 'Altera porta')
    async handleBox(
        @Param('id') id: string,
        @Param('tag', ParseIntPipe) tag: number,
        @Body() body: RegistryBoxDto,
    ) {

        return this.guard(async () => {
            await this.commands.updateBoxes(id, [{ ...body, tag }]);
            return this.query.find(id);
        });
    }

    @Post('modulockers/:id/boxes/:tag/normalize')
    @ApiOperation({
        summary: "Normalizar porta",
        description: "Como o relatório de box com defeito do MCMManut: a ação 1 com o cenário 1 da porta e o "
            + "comando 7, direto na fila de comandos, e a notificação de defeito marcada como normalizada.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyRegistryBox',
        description: (req) => `Normaliza a porta ${req?.params?.tag} do modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleNormalizeBox(@Param('id') id: string, @Param('tag', ParseIntPipe) tag: number) {

        return this.guard(async () => this.device.normalizeBox(id, tag));
    }

    @Get('modulockers/:id/notifications')
    @ApiOperation({
        summary: "Última comunicação",
        description: "As 5000 últimas notificações do modulocker; a busca é por número da porta, descrição ou tag.",
    })
    @ApiQuery({ name: 'search', required: false })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleNotifications(@Param('id') id: string, @Query('search') search?: string) {

        return this.guard(async () => this.query.notifications(id, search));
    }

    @Post('modulockers/:id/send/users')
    @ApiOperation({ summary: "Enviar atualização de usuários", description: "Tarefa de usuários na fila do Delphi." })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia usuários ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleSendUsers(@Param('id') id: string) {

        return this.guard(async () => this.device.sendUsers(id));
    }

    @Post('modulockers/:id/send/config')
    @ApiOperation({ summary: "Enviar atualização de configuração", description: "Tarefa de configuração na fila do Delphi." })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia configuração ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleSendConfig(@Param('id') id: string) {

        return this.guard(async () => this.device.sendConfig(id, 'configuração'));
    }

    @Post('modulockers/:id/send/reset')
    @ApiOperation({
        summary: "Enviar reset",
        description: "Como no MCMManut, grava a mesma tarefa de configuração; o andamento é o de send/config.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    @AuditHttp({
        operation: AuditOperation.UPDATE,
        entity: 'LegacyRegistrySend',
        description: (req) => `Envia reset ao modulocker ${req?.params?.id} no legado`,
        entityIdFrom: 'params.id',
    })
    async handleSendReset(@Param('id') id: string) {

        return this.guard(async () => this.device.sendConfig(id, 'reset'));
    }

    @Get('modulockers/:id/send/:kind')
    @ApiOperation({
        summary: "Andamento do envio",
        description: "kind = users ou config: onde está o último envio, do pedido à confirmação do equipamento.",
    })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleSendStatus(@Param('id') id: string, @Param('kind') kind: string) {

        return this.guard(async () => {
            if (kind !== 'users' && kind !== 'config')
                throw new RegistryModulockerNotFoundError(`Envio ${kind} não existe`);
            return this.device.sendStatus(id, kind);
        });
    }

    @Get('modulockers/:id/parameters')
    @ApiOperation({ summary: "Parâmetros do MCM", description: "A grade MLMCMPARAMETER." })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleParameters(@Param('id') id: string) {

        return this.guard(async () => this.commands.listParameters(id, 'mcm'));
    }

    @Put('modulockers/:id/parameters/:key')
    @ApiOperation({ summary: "Alterar parâmetro do MCM", description: "Só o valor; a chave tem de existir." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryParameter', 'Altera parâmetro do MCM')
    async handleParameter(@Param('id') id: string, @Param('key') key: string, @Body() body: RegistryParameterDto) {

        return this.guard(async () => {
            await this.commands.updateParameter(id, 'mcm', key, body.value);
            return this.commands.listParameters(id, 'mcm');
        });
    }

    @Get('modulockers/:id/operational-parameters')
    @ApiOperation({ summary: "Parâmetros operacionais", description: "A grade MLPARAMETROOPERACIONAL." })
    @UserHasProfile(REGISTRY_PROFILES)
    async handleOperationalParameters(@Param('id') id: string) {

        return this.guard(async () => this.commands.listParameters(id, 'operational'));
    }

    @Put('modulockers/:id/operational-parameters/:key')
    @ApiOperation({ summary: "Alterar parâmetro operacional", description: "Só o valor; a chave tem de existir." })
    @UserHasProfile(REGISTRY_PROFILES)
    @audited('LegacyRegistryParameter', 'Altera parâmetro operacional')
    async handleOperationalParameter(@Param('id') id: string, @Param('key') key: string, @Body() body: RegistryParameterDto) {

        return this.guard(async () => {
            await this.commands.updateParameter(id, 'operational', key, body.value);
            return this.commands.listParameters(id, 'operational');
        });
    }

    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof RegistryModulockerNotFoundError
                || error instanceof RegistryCatalogNotFoundError)
                throw new HttpException(error.message, 404);

            if (error instanceof RegistryConflictError)
                throw new HttpException(error.message, 409);

            if (error instanceof RegistryRefusedError)
                throw new HttpException(error.message, 422);

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao executar a operação', 500,
            );
        }
    }
}
