import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppComplementKind,
    AppComplementStandardResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-complement/app-complement.interface";

/** O modulocker nao tem complemento padrao cadastrado. */
export class ComplementStandardEmptyError extends Error {}

/**
 * Os complementos de endereco que a tela de cadastro do app oferece.
 *
 * Reproduz o `TListaTipoComplementoPadrao.Get`
 * (`Model.registerMCM.pas:3040`): um campo por tipo do modulocker — torre,
 * bloco, apartamento —, cada um com os valores ja cadastrados.
 */
@Injectable()
export class AppBffComplementService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async readStandard(idMcm: number): Promise<AppComplementStandardResult> {

        /**
         * A ordem **e** o agrupamento: o Delphi percorre o cursor uma vez so e
         * abre um tipo novo toda vez que o `UUIDTIPOCOMPLEMENTO` muda. Trocar o
         * `ORDER BY` embaralharia os campos da tela e ainda quebraria os grupos
         * em pedacos.
         */
        const rows = await this.dataSource.query(`
            SELECT INS.IDSITE, MP.UUIDMCM_COMPLEMENTOPADRAO, MP.VLCOMPLEMENTO,
                   MP.SOMENTENUMERO, TC.DSCOMPLEMENTO, TC.UUIDTIPOCOMPLEMENTO
            FROM MLMCM_COMPLEMENTOPADRAO MP WITH(NOLOCK)
                JOIN MLMCM M WITH(NOLOCK) ON MP.IDENDERECO = M.IDENDERECO
                JOIN MLINSTALL INS WITH(NOLOCK) ON ( INS.IDINSTALL = M.IDINSTALL )
                JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON TC.IDTIPOCOMPLEMENTO = MP.IDTIPOCOMPLEMENTO
            WHERE M.IDMCM = @0
            ORDER BY MP.IDENDERECO, MP.ORDEM, MP.VLCOMPLEMENTO
        `, [idMcm]);

        if (!rows?.length)
            throw new ComplementStandardEmptyError('Nenhum complemento padrao cadastrado');

        const kinds: AppComplementKind[] = [];

        for (const row of rows) {

            const kindId = this.withoutBraces(row.UUIDTIPOCOMPLEMENTO);
            const onlyNumber = Number(row.SOMENTENUMERO ?? 0);

            let kind = kinds[kinds.length - 1];

            if (!kind || kind.kindId !== kindId) {
                kind = {
                    kindId,
                    label: row.DSCOMPLEMENTO ?? '',
                    onlyNumber,
                    values: [],
                };
                kinds.push(kind);
            }

            /**
             * Tipo numerico e campo livre: o Delphi nao monta a lista de
             * valores para ele, e a tela do app oferece digitacao. Mandar os
             * valores mesmo assim trocaria o campo por uma selecao.
             */
            if (onlyNumber === 0) {
                kind.values.push({
                    valueId: this.withoutBraces(row.UUIDMCM_COMPLEMENTOPADRAO),
                    value: row.VLCOMPLEMENTO ?? '',
                });
            }
        }

        /**
         * `IDSITE` sai **como esta na coluna**, com as chaves se ela as tiver:
         * e o unico dos tres que o Delphi nao recorta, e o app compara esse
         * valor com o `IDSITE` que ja recebeu em outras respostas.
         */
        return { idSite: rows[0].IDSITE ?? '', kinds };
    }

    /**
     * O legado guarda uuid entre chaves e o Delphi as recorta antes de
     * serializar (`copy(s, 2, length(s) - 2)`). O app compara essas strings com
     * o que ja tem guardado, entao a chave a mais mudaria o valor.
     */
    private withoutBraces(value: string): string {

        if (!value) return '';

        return value.startsWith('{') && value.endsWith('}')
            ? value.slice(1, -1)
            : value;
    }
}
