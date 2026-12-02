import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppManagerAccessRequest,
    AppManagerAccessRow,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * A janela de acesso de gestao do sindico, da `MLUSUARIOADMACESSO`.
 *
 * A tabela guarda **uma linha por dia da semana** por grupo de usuario, e o
 * grupo e que leva ao modulocker. Nao ha `IDMCM` nela: o caminho passa pela
 * unidade logica do grupo, que aponta para o modulo, que aponta para o
 * modulocker — o mesmo trajeto que o `SQL_MCMLIST` do Delphi percorre para
 * montar a lista de condominios do app.
 *
 * Aqui e leitura pura: nenhuma linha e recortada por dia nem por hora. Quem
 * decide qual janela vale agora e o ews044, porque a decisao depende do relogio
 * e do fuso do modulocker, e la ela pode ser testada sem banco.
 */
@Injectable()
export class AppBffManagerAccessService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async read(request: AppManagerAccessRequest): Promise<AppManagerAccessRow[]> {

        const idUsuario = Number(request?.idUsuario);

        if (!idUsuario) return [];

        const rows = await this.dataSource.query(`
            SELECT DISTINCT
                A.IDUSUARIO, MCM.IDMCM,
                A.DIASEMANA, A.INICIO, A.FIM, F.GMT
            FROM MLUSUARIOADMACESSO A WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO GRUS WITH(NOLOCK)
                    ON ( GRUS.IDGRUPOUSUARIO = A.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK)
                    ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MCM WITH(NOLOCK) ON ( MD.IDMCM = MCM.IDMCM )
                LEFT JOIN MLENDERECO E WITH(NOLOCK)
                    ON ( E.IDENDERECO = MCM.IDENDERECO )
                LEFT JOIN MLCIDADE C WITH(NOLOCK) ON ( C.IDCIDADE = E.IDCIDADE )
                LEFT JOIN MLFUSOHORARIO F WITH(NOLOCK)
                    ON ( F.IDFUSOHORARIO = C.IDFUSOHORARIO )
            WHERE A.IDUSUARIO = @0
            ORDER BY MCM.IDMCM ASC, A.DIASEMANA ASC
        `, [idUsuario]);

        /**
         * O fuso entra por `LEFT JOIN` de proposito: modulocker sem cidade
         * cadastrada nao pode sumir da lista. Sem fuso, `GMT` sai zero, como no
         * `modulockerOf` da credencial do sindico — a janela ainda descreve a
         * hora local certa, so a conversao para UTC fica em UTC.
         */
        return (rows ?? []).map((row): AppManagerAccessRow => ({
            idUsuario: Number(row.IDUSUARIO),
            idMcm: Number(row.IDMCM),
            weekday: Number(row.DIASEMANA ?? 0),
            start: String(row.INICIO ?? ''),
            end: String(row.FIM ?? ''),
            gmt: Number(row.GMT ?? 0),
        }));
    }
}
