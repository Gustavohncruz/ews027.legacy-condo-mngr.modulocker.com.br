import { Column, Entity, PrimaryColumn } from "typeorm";

/**
 * `MLMODELONEGOCIO` — catálogo de modelo de negócio do legado (PROPOSTA §2.1).
 *
 * Em QA: `1 CONDOMINIO` (op. 1, `BOXEXCLUSIVO=1`) · `2 LOCACAO` (op. 2) ·
 * `3 TESTE LOCACAO TERCEIROS` (op. 3) · `5 LOCACAO` (op. 2). Catálogo de ID
 * fixo — a PK não é identity.
 *
 * O modelo de negócio é atributo do **módulo** (`MLUNIDADELOGICA`), não do
 * condomínio. A coerção para condomínio (D6 / R10) acontece na análise do
 * ews034; o leitor entrega o catálogo cru (R1).
 *
 * Entidade de leitura de schema alheio — nenhuma migration a cria (R2).
 */
@Entity({
    name: 'MLMODELONEGOCIO'
})
export class MlModeloNegocio {

    @PrimaryColumn({
        type: 'int',
        name: 'IDMODELONEGOCIO'
    })
    idModeloNegocio: number;

    /** Referencia `MLOPERACAO.IDMLOPERACAO` */
    @Column({
        type: 'int',
        name: 'IDMLOPERACAO',
        nullable: true
    })
    idMlOperacao: number;

    @Column({
        type: 'varchar',
        name: 'DSMODELONEGOCIO',
        nullable: true
    })
    dsModeloNegocio: string;

    /** Vira `LocalSettingsInterface.exclusiveBox` (§2.7a) */
    @Column({
        type: 'int',
        name: 'BOXEXCLUSIVO',
        nullable: true
    })
    boxExclusivo: number;

    /** Referencia `MLSTMODELONEGOCIO.IDSTMODELONEGOCIO` — 0 = ATIVO */
    @Column({
        type: 'int',
        name: 'STMODELONEGOCIO',
        nullable: true
    })
    stModeloNegocio: number;

    serialize() {
        return this;
    }
}
