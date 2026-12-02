import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffCondo,
    AppBffComplement,
    AppBffMembership,
    AppBffUser,
    AppBffUserLookup,
    AppBffUserReadRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * O usuario do app mobile, na base legada.
 *
 * As consultas reproduzem as do Delphi `WebServiceRestModulockerApp`
 * (`Model/Model.clientUser.pas`: `SQL_CLIENTUSER`, `SQL_MCMLIST` e `SQL_COMPL`),
 * porque e o `GET /api_mobile/clientUserApp` que o ews044 vai servir com isto —
 * e o contrato que os dois apps leem nao pode mudar.
 *
 * Cada recorte das SQLs originais esta comentado onde aparece: eles decidem o
 * que o app enxerga na tela, e retirar qualquer um muda comportamento.
 *
 * A resposta sai com os identificadores do legado, em texto. Quem traduz para o
 * inteiro do contrato do app e o ews044, pela projecao de roteamento.
 */
@Injectable()
export class AppBffUserService {

    private readonly logger = new Logger(AppBffUserService.name);

    /**
     * Chave do parametro operacional que marca o entregador.
     *
     * O `SQL_MCMLIST` do Delphi passa essa chave por `Format`; aqui ela vira
     * parametro, mas o valor precisa ser o mesmo ou o `ENTREGADOR` sai sempre 0.
     *
     * TODO(especialista Delphi): confirmar a constante usada em producao. No
     * fonte ela chega em `getClientuser` por argumento e nao esta literal no
     * arquivo. O app usa esse campo para decidir se a pessoa aparece como
     * entregador no condominio; errado, o morador vira entregador ou o
     * entregador some da tela.
     */
    private static readonly COURIER_PARAMETER_KEY = 'ENTREGADOR';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * O legado guarda `UUIDTIPOCOMPLEMENTO` **entre chaves**, e o Delphi as
     * recorta em todo lugar onde emite o campo (`Model.clientUser.pas:5157`,
     * `:5172`, `:7260` e `Model.registerMCM.pas:3075`).
     *
     * A tela de cadastro casa os dois lados: ela procura o tipo vindo do
     * `ComplementStandard` usando o uuid que veio do `ENDECOMPL` do usuario
     * (`address_complement_definition_page.dart:244`). Com um lado `{uuid}` e o
     * outro `uuid`, o tipo nao e encontrado e o campo deixa de oferecer os
     * valores do condominio — vira digitacao livre, sem erro em lugar nenhum.
     */
    private static withoutBraces(value?: string): string {

        if (!value) return '';

        return value.startsWith('{') && value.endsWith('}')
            ? value.slice(1, -1)
            : value;
    }

    async readUser(request: AppBffUserReadRequest): Promise<AppBffUser | null> {

        const user = await this.readScalars(request);

        if (!user) return null;

        user.condos = await this.readCondos(user.id);

        return user;
    }

    /**
     * Os campos do proprio usuario.
     *
     * O filtro depende de como o app procurou, e os tres recortes sao os do
     * Delphi: por telefone so entra quem tem vinculo em estado 0 ou nulo; por
     * email entra tambem o estado 3; por id nao ha filtro de vinculo nenhum — e
     * o caminho normal do app, que ja sabe quem e o usuario.
     *
     * **A ordem faz parte do contrato.** Telefone repetido em `MLUSUARIO`
     * acontece — numero que trocou de dono, cadastro refeito, importacao que
     * trouxe o mesmo contato duas vezes —, e sem `ORDER BY` a linha que volta e
     * a que o banco escolher. O app le sempre o primeiro item da resposta, entao
     * o efeito e ele mostrar ora um morador, ora outro, sem erro em lugar
     * nenhum. `IDUSUARIO` crescente e a ordem de cadastro: vale o primeiro.
     */
    private async readScalars(request: AppBffUserReadRequest): Promise<AppBffUser | null> {

        const { where, parameters } = this.lookupFilter(request);

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                U.IDUSUARIO, U.NMUSUARIO, U.TELEFONE, U.TOKEN, U.OBS, U.GUID,
                U.SYSTEMOP, U.VERSIONOP, U.NOTIFYWPP, U.IDSTAPP,
                U.FLCADEIRANTE, U.FLRECEIVEINCOMMONBOXES, U.STUSUARIO, U.SENHA
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM )
            ${where}
            ORDER BY U.IDUSUARIO ASC
        `, parameters);

        if (!rows?.length) return null;

        const row = rows[0];

        return {
            id: String(row.IDUSUARIO),
            name: row.NMUSUARIO ?? '',
            phone: row.TELEFONE ?? '',
            pushToken: row.TOKEN ?? '',
            deviceKey: row.GUID ?? '',
            operatingSystem: row.SYSTEMOP ?? '',
            appVersion: row.VERSIONOP ?? '',
            hasAccessibility: Number(row.FLCADEIRANTE ?? 0) === 1,
            receiveOnRegularBoxes: Number(row.FLRECEIVEINCOMMONBOXES ?? 0) === 1,
            notifyWhatsapp: Number(row.NOTIFYWPP ?? 0) === 1,
            notes: row.OBS ?? '',
            /** O `APPSTATUS` do `TclientUserApp` e o `IDSTAPP` gravado (`Model.clientUser.pas:5531`). */
            appStatus: Number(row.IDSTAPP) || undefined,
            /** `CASE ISNULL(U.STUSUARIO,0)` do `SQL_CLIENTUSER` (`Model.clientUser.pas:5371`). */
            accountStatus: Number(row.STUSUARIO ?? 0),
            /** `U.SENHA PSW`, como esta gravada (`Model.clientUser.pas:5373` e `:5524`). */
            managerPassword: row.SENHA ?? '',
            condos: [],
        };
    }

    private lookupFilter(request: AppBffUserReadRequest): {
        where: string;
        parameters: unknown[];
    } {
        switch (request.lookup) {
            case AppBffUserLookup.Phone:
                return {
                    where: `WHERE ( GU.STUSUARIO = 0 OR GU.STUSUARIO IS NULL )
                            AND U.TELEFONE = @0`,
                    parameters: [request.value],
                };

            case AppBffUserLookup.Email:
                return {
                    where: `WHERE ( GU.STUSUARIO = 0 OR GU.STUSUARIO = 3 OR GU.STUSUARIO IS NULL )
                            AND U.EMAIL = @0`,
                    parameters: [request.value],
                };

            case AppBffUserLookup.Id:
            default:
                return { where: `WHERE U.IDUSUARIO = @0`, parameters: [Number(request.value)] };
        }
    }

    /**
     * Os condominios do usuario — o `MCMLIST` do contrato.
     *
     * **Sem recorte de estado**, como o `SQL_MCMLIST` do Delphi desde 20/08/2025
     * (`Model.clientUser.pas:5404`, o `IN (0, 4)` foi retirado): vem o vinculo
     * ativo, aguardando, removido (2) e bloqueado (3). O app apaga do aparelho o
     * que chega fora de 0 e 4; sem a linha, o condominio de onde o morador saiu
     * ficaria no aparelho. A recusa apaga a linha, entao o 5 nao aparece.
     */
    private async readCondos(userId: string): Promise<AppBffCondo[]> {

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                MCM.IDMCM, MCM.DSMCM, GU.FLUSERADM, GU.STUSUARIO,
                E.IDENDERECO, E.LOGRADOURO, E.NUMERO, E.BAIRRO, E.CEP,
                C.DSCIDADE, UF.UF, INS.IDSITE, INS.DSINSTALL,
                ISNULL(PO.VALOR, 0) ENTREGADOR
            FROM MLUSUARIO U
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLOWNER O ON ( GRUS.IDOWNER = O.IDOWNER )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM ON ( MD.IDMCM = MCM.IDMCM )
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO AND UE.IDMCM = MCM.IDMCM )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLCIDADE C ON ( E.IDCIDADE = C.IDCIDADE )
                JOIN MLUF UF ON ( C.IDUF = UF.IDUF )
                JOIN MLINSTALL INS ON ( INS.IDINSTALL = MCM.IDINSTALL )
                LEFT JOIN MLPARAMETROOPERACIONAL PO ON ( PO.CHAVE = @1 AND PO.IDMCM = MCM.IDMCM )
            WHERE U.IDUSUARIO = @0
        `, [Number(userId), AppBffUserService.COURIER_PARAMETER_KEY]);

        const condos: AppBffCondo[] = [];

        for (const row of rows ?? []) {
            condos.push({
                modulockerId: String(row.IDMCM),
                modulockerDescription: row.DSMCM ?? '',
                siteId: row.IDSITE ?? '',
                siteDescription: row.DSINSTALL ?? '',
                street: row.LOGRADOURO ?? '',
                number: row.NUMERO ?? '',
                district: row.BAIRRO ?? '',
                zipCode: row.CEP ?? '',
                city: row.DSCIDADE ?? '',
                state: row.UF ?? '',
                isManager: Number(row.FLUSERADM ?? 0) === 1,
                isCourier: Number(row.ENTREGADOR ?? 0) === 1,
                /** O valor como o Delphi o manda: `3` e iFood e correio. */
                courierMode: Number(row.ENTREGADOR ?? 0),
                /** 4 e o vinculo pendente de aprovacao; 0 e o ativo. */
                membership: Number(row.STUSUARIO ?? 0) === 4
                    ? AppBffMembership.Pending
                    : AppBffMembership.Active,
                /** `ISNULL(GU.STUSUARIO, 0)`, como o `AsInteger` do Delphi le o nulo. */
                status: Number(row.STUSUARIO ?? 0),
                addressId: String(row.IDENDERECO),
                complements: await this.readComplements(row.IDENDERECO, userId),
            });
        }

        return condos;
    }

    /**
     * O complemento de endereco daquele usuario naquele condominio.
     *
     * No legado o endereco e por vinculo, e nao do condominio — vem de
     * `MLUSUARIO_MLENDERECO`. A ordem sai de `MLMCM_MLTIPOCOMPLEMENTO`, que e o
     * que define como o app monta o texto do complemento.
     */
    private async readComplements(
        addressId: number,
        userId: string,
    ): Promise<AppBffComplement[]> {

        const rows = await this.dataSource.query(`
            SELECT
                C.IDCOMPLEMENTO, C.IDTIPOCOMPLEMENTO, C.VLCOMPLEMENTO,
                TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO, TCMC.ORDEM
            FROM MLCOMPLEMENTO C
                JOIN MLTIPOCOMPLEMENTO TC ON ( C.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
                JOIN MLUSUARIO_MLENDERECO USUEND ON ( USUEND.IDENDERECO = C.IDENDERECO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO TCMC
                    ON ( TCMC.IDMCM = USUEND.IDMCM AND TCMC.IDTIPOCOMPLEMENTO = TC.IDTIPOCOMPLEMENTO )
            WHERE C.IDENDERECO = @0
              AND USUEND.IDUSUARIO = @1
            ORDER BY TCMC.ORDEM
        `, [addressId, Number(userId)]);

        return (rows ?? []).map((row) => ({
            id: String(row.IDCOMPLEMENTO),
            kindId: String(row.IDTIPOCOMPLEMENTO),
            kindUuid: AppBffUserService.withoutBraces(row.UUIDTIPOCOMPLEMENTO),
            kindLabel: row.DSCOMPLEMENTO ?? '',
            value: row.VLCOMPLEMENTO ?? '',
            order: Number(row.ORDEM ?? 0),
        }));
    }
}
