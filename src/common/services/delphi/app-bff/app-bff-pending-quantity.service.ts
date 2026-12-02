import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffPendingQuantity,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * Quantas encomendas em cada instalacao que o sindico administra.
 *
 * Reproduz `GetQtdTransaction` (`Model.Transaction.pas`), inclusive os dois
 * recortes que decidem o numero:
 *
 * - **so as instalacoes que a pessoa administra** — `FLUSERADM = 1` com o
 *   vinculo ativo (`STUSUARIO = 0`). Sem isso a conta sairia pelos condominios
 *   em que ela e apenas moradora;
 * - **conta sempre os estados `7` e `8`** — porta com falha e porta deixada
 *   aberta, o que o sindico tem de resolver. O Delphi ignora o status que o app
 *   manda: o filtro por status esta comentado no `origin/devel`
 *   (`Model.Transaction.pas`, `SQL_QTDTRANSACTION`).
 *
 * O `LEFT JOIN` na transacao e de proposito: instalacao sem encomenda aparece
 * na lista com zero, e nao some dela.
 */
@Injectable()
export class AppBffPendingQuantityService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async read(idUsuario: number): Promise<AppBffPendingQuantity[]> {

        const rows = await this.dataSource.query(`
            SELECT COUNT(T.IDTRANSACAO) QTD, I.IDSITE
            FROM MLGRUPOUSUARIO G WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
                    ON GU.IDGRUPOUSUARIO = G.IDGRUPOUSUARIO AND GU.IDUSUARIO = @0
                   AND ISNULL(GU.FLUSERADM, 0) = 1 AND ISNULL(GU.STUSUARIO, 0) = 0
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON G.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
                JOIN MLMODULE MO WITH(NOLOCK) ON MO.IDMODULE = UL.IDMODULE
                JOIN MLMCM M WITH(NOLOCK) ON M.IDMCM = MO.IDMCM
                JOIN MLINSTALL I WITH(NOLOCK) ON ( M.IDINSTALL = I.IDINSTALL )
                JOIN MLLOCACAO L WITH(NOLOCK) ON L.IDMCM = M.IDMCM
                LEFT JOIN MLTRANSACAO T WITH(NOLOCK)
                    ON L.IDTRANSACAO = T.IDTRANSACAO AND ISNULL(T.STTRANSACAO, 0) IN ( 7, 8 )
            GROUP BY I.IDSITE
            ORDER BY I.IDSITE
        `, [idUsuario]);

        return (rows ?? []).map((row: Record<string, unknown>) => ({
            siteId: String(row.IDSITE ?? ''),
            quantity: Number(row.QTD ?? 0),
        }));
    }
}
