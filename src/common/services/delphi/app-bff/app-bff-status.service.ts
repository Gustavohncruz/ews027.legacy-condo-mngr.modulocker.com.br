import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";

/**
 * O estado da entrega, como a versao do aparelho de quem pediu o enxerga.
 *
 * O Delphi le `MLUSUARIO.APPVERSION` do usuario logado e, quando ela e menor
 * que `2.2.0`, entrega o estado `14` (renovacao pedida) como `4`. Aparelho
 * antigo nao trata o estado novo e mostraria a entrega sem rotulo.
 *
 * A comparacao e a mesma **de string** que o Delphi faz (`appversion <
 * '2.2.0'`), com o defeito que ela carrega: `'2.10.0'` e menor que `'2.2.0'`
 * nessa ordem, entao aparelho em 2.10 tambem recebe o remapeamento. E o que
 * roda em producao hoje; trocar por comparacao semantica mudaria o que o app
 * recebe sem ninguem ter pedido.
 */
@Injectable()
export class AppBffStatusService {

    /** O estado que so a partir desta versao o app sabe desenhar. */
    private static readonly RENEW_REQUESTED = '14';

    /** O estado equivalente para quem nao conhece o `14`. */
    private static readonly RENEW_FALLBACK = '4';

    private static readonly FIRST_VERSION_WITH_RENEW = '2.2.0';

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Sem `requesterId` nao ha remapeamento.
     *
     * E o caso das leituras que nao carregam quem pediu: melhor devolver o
     * estado como esta no banco do que assumir aparelho antigo.
     */
    async appVersionOf(requesterId?: string): Promise<string> {

        const id = Number(requesterId);

        if (!id) return '';

        const rows = await this.dataSource.query(`
            SELECT ISNULL(APPVERSION, '0') APPVERSION FROM MLUSUARIO WHERE IDUSUARIO = @0
        `, [id]);

        return String(rows?.[0]?.APPVERSION ?? '');
    }

    translate(status: unknown, appVersion: string): string {

        const current = String(status ?? '');

        if (current !== AppBffStatusService.RENEW_REQUESTED) return current;

        if (!appVersion) return current;

        return appVersion < AppBffStatusService.FIRST_VERSION_WITH_RENEW
            ? AppBffStatusService.RENEW_FALLBACK
            : current;
    }
}
