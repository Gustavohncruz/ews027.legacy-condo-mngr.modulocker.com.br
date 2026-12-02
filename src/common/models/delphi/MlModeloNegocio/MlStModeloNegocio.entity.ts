import { Column, Entity, PrimaryColumn } from "typeorm";

/**
 * `MLSTMODELONEGOCIO` — catálogo de status do modelo de negócio (PROPOSTA §2.1).
 *
 * Em QA: `0 ATIVO` · `1 INATIVO` · `2 EXCLUIDO`. Por conter o valor `0`, a PK
 * **não** é identity; é catálogo de ID fixo.
 *
 * Entidade de leitura de schema alheio — nenhuma migration a cria (R2).
 */
@Entity({
    name: 'MLSTMODELONEGOCIO'
})
export class MlStModeloNegocio {

    @PrimaryColumn({
        type: 'int',
        name: 'IDSTMODELONEGOCIO'
    })
    idStModeloNegocio: number;

    @Column({
        type: 'varchar',
        name: 'NOME',
        nullable: true
    })
    nome: string;

    serialize() {
        return this;
    }
}
