import { Column, Entity, PrimaryColumn } from "typeorm";

/**
 * `MLOPERACAO` — catálogo de operação do legado (PROPOSTA §2.1).
 *
 * Em QA: `1 ENTREGA CONDOMINIO` · `2 LOCACAO PROPRIA` · `3 LOCACAO TERCEIROS`.
 * Catálogo de ID fixo — a PK não é identity.
 *
 * Entidade de leitura de schema alheio — nenhuma migration a cria (R2).
 */
@Entity({
    name: 'MLOPERACAO'
})
export class MlOperacao {

    @PrimaryColumn({
        type: 'int',
        name: 'IDMLOPERACAO'
    })
    idMlOperacao: number;

    @Column({
        type: 'varchar',
        name: 'DSOPERACAO',
        nullable: true
    })
    dsOperacao: string;

    serialize() {
        return this;
    }
}
