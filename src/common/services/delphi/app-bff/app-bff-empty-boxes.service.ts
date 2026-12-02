import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { AppBffEmptyBox } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * As caixas livres de uma instalacao, na base legada.
 *
 * Reproduz o `SearchBoxIsEmpty` do Delphi (`Model/Model.Transaction.pas:2938`),
 * que serve o `GET /api_mobile/BoxIsEmpty/{idSite}`.
 *
 * **Livre e caixa sem locacao aberta**: o `LEFT JOIN` em `MLLOCACAO` com
 * `DHFIM IS NULL`, exigindo `IDLOCACAO IS NULL`. Caixa cuja locacao ja terminou
 * conta como livre, e e por isso que o recorte e pela locacao viva, e nao pela
 * existencia dela.
 *
 * Devolve **linhas planas**, uma por caixa. Quem monta a arvore que o app le —
 * instalacao, equipamentos, caixas — e o ews044, que e quem conhece o formato
 * publicado.
 */
@Injectable()
export class AppBffEmptyBoxesService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async read(siteId: string): Promise<AppBffEmptyBox[]> {

        const rows = await this.dataSource.query(`
            SELECT I.IDSITE, I.DSINSTALL, MCM.IDMCM, MCM.DSMCM, B.IDBOX, B.TAG, TB.DESCRICAO
            FROM MLBOX B WITH(NOLOCK)
                JOIN MLTAMANHOBOX TB WITH(NOLOCK) ON ( B.IDTAMANHOBOX = TB.IDTAMANHOBOX )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( B.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE M WITH(NOLOCK) ON ( UL.IDMODULE = M.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MCM.IDMCM = M.IDMCM )
                JOIN MLINSTALL I WITH(NOLOCK) ON ( MCM.IDINSTALL = I.IDINSTALL )
                LEFT JOIN MLLOCACAO L WITH(NOLOCK)
                    ON ( L.IDBOX = B.IDBOX AND L.DHFIM IS NULL )
            WHERE I.IDSITE = @0 AND L.IDLOCACAO IS NULL
            ORDER BY MCM.DSMCM, B.TAG
        `, [siteId]);

        return (rows ?? []).map((row: Record<string, unknown>) => ({
            siteId: String(row.IDSITE ?? ''),
            siteName: String(row.DSINSTALL ?? ''),
            mcmRef: String(row.IDMCM ?? ''),
            mcmName: String(row.DSMCM ?? ''),
            boxId: String(row.IDBOX ?? ''),
            tag: Number(row.TAG ?? 0),
            sizeLabel: String(row.DESCRICAO ?? ''),
        }));
    }
}
