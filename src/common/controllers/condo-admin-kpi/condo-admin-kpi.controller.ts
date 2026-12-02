import { Controller, Get, HttpException, Query, UseGuards } from "@nestjs/common";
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
import {
    CondoAdminKpiService,
    KPI_DEFAULT_PERIOD,
    KPI_PERIODS,
    KpiPeriod,
    ModulockerKpi,
} from "src/common/services/delphi/condo-admin/condo-admin-kpi.service";

const CONDO_ADMIN_PROFILES = {
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager],
    message: 'Acesso restrito ao backoffice e à gestão de condomínio',
};

/**
 * Os KPIs das encomendas dos condomínios que ainda estão no Delphi, somados
 * sobre o escopo de quem pede — o que o painel do `ModulockerRestFront`
 * servia em `MCMSStatus` e `MCMChart`, um modulocker por vez.
 *
 * Vêm do cálculo de cinco em cinco minutos; `computedAt` diz de quando.
 */
@ApiTags("KPIs do legado")
@Controller({ path: EndpointName.condoAdminKpis, version: '1' })
@UseGuards(JwtAuthGuard)
export class CondoAdminKpiController {

    constructor(
        private readonly kpis: CondoAdminKpiService,
    ) { }

    /** Ver o `scopeOf` do `CondoAdminUserController`. */
    private scopeOf(user: IAuthUser): string[] | undefined {

        return user.accountType === AccountTypes.condomanager
            ? (user.condoIds ?? [])
            : undefined;
    }

    @Get()
    @ApiOperation({
        summary: "KPIs das encomendas",
        description: "Entregas, retiradas, encomendas no armário, equipamentos, usuários e ocupação das portas.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleKpis(
        @User() user: IAuthUser,
        @Query('condoId') condoId?: string,
        @Query('modulockerId') modulockerId?: string,
        @Query('period') period?: string,
    ) {

        return this.guard(async () =>
            this.kpis.read({ condoId, modulockerId }, this.scopeOf(user), this.periodOf(period)));
    }

    @Get('deliveries')
    @ApiOperation({
        summary: "Encomendas no período",
        description: "Entregues, retiradas, coletadas, canceladas por origem, vencidas e com porta aberta, com taxa e variação contra o período anterior.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleDeliveries(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.deliveries(kpis, period));
    }

    @Get('series')
    @ApiOperation({
        summary: "Série de entregas e retiradas",
        description: "Por hora no período de 24h e por dia nos demais.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleSeries(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.series(kpis, period));
    }

    @Get('pickup-time')
    @ApiOperation({
        summary: "Tempo de retirada",
        description: "Tempo entre a entrega na porta e a retirada: média, mediana, p90 e faixas.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handlePickupTime(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.pickupTime(kpis, period));
    }

    @Get('heatmap')
    @ApiOperation({
        summary: "Mapa de calor",
        description: "Entregas e retiradas por dia da semana e hora, no horário de Brasília.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleHeatmap(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.heatmap(kpis, period));
    }

    @Get('backlog')
    @ApiOperation({
        summary: "Encomendas na porta agora",
        description: "Por estado, vencidas pelo prazo e por idade. Não depende do período.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleBacklog(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis) => this.kpis.backlog(kpis));
    }

    @Get('boxes')
    @ApiOperation({
        summary: "Portas",
        description: "Portas por tamanho, entregas e giro no período, portas sem uso e ocupação.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleBoxes(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.boxes(kpis, period));
    }

    @Get('carriers')
    @ApiOperation({
        summary: "Entregadores e formas de entrega",
        description: "Volume e tempo de retirada por entregador e por forma de entrega.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleCarriers(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.carriers(kpis, period));
    }

    @Get('units')
    @ApiOperation({
        summary: "Unidades",
        description: "As que mais recebem, as que mais deixam vencer e as mais lentas para retirar.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleUnits(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.units(kpis, period));
    }

    @Get('users')
    @ApiOperation({
        summary: "Moradores",
        description: "Com app, sem app, ativações no período, versão do app e sistema operacional.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleUsers(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.users(kpis, period));
    }

    @Get('equipment')
    @ApiOperation({
        summary: "Equipamentos",
        description: "Online, último keep-alive e comandos da fila que falharam no período.",
    })
    @ApiQuery({ name: 'condoId', required: false })
    @ApiQuery({ name: 'modulockerId', required: false })
    @ApiQuery({ name: 'period', required: false, enum: Object.keys(KPI_PERIODS) })
    @UserHasProfile(CONDO_ADMIN_PROFILES)
    async handleEquipment(@User() user: IAuthUser, @Query() query: KpiQuery) {

        return this.view(user, query, (kpis, period) => this.kpis.equipment(kpis, period));
    }

    private async view<T>(
        user: IAuthUser,
        query: KpiQuery,
        build: (kpis: ModulockerKpi[], period: KpiPeriod) => T,
    ): Promise<T> {

        return this.guard(async () => {
            const period = this.periodOf(query?.period);
            const kpis = await this.kpis.select(
                { condoId: query?.condoId, modulockerId: query?.modulockerId },
                this.scopeOf(user),
            );
            return build(kpis, period);
        });
    }

    private periodOf(period?: string): KpiPeriod {

        if (!period) return KPI_DEFAULT_PERIOD;

        if (!(period in KPI_PERIODS))
            throw new HttpException(`Período inválido: ${period}. Aceitos: ${Object.keys(KPI_PERIODS).join(', ')}`, 400);

        return period as KpiPeriod;
    }

    private async guard<T>(operation: () => Promise<T>): Promise<T> {

        try {

            return await operation();

        } catch (error) {

            if (error instanceof HttpException) throw error;

            throw new HttpException(
                error instanceof Error ? error.message : 'Erro ao ler os KPIs', 500,
            );
        }
    }
}

interface KpiQuery {
    condoId?: string;
    modulockerId?: string;
    period?: string;
}
