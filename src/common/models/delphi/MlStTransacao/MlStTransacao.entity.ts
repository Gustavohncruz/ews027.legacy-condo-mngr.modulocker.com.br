import { Column, Entity, PrimaryColumn } from "typeorm";

/**
 * `MLSTTRANSACAO` — catálogo dos 17 status de transação do legado (PROPOSTA §5.6.1).
 *
 * Medido em QA: `MLSTTRANSACAO == TransactionStatusLegacy` (ec010.types) em
 * 17/17 linhas, `IDSTTRANSACAO` de 0 a 16 — por conter o valor `0`, a PK **não**
 * é identity; é catálogo de ID fixo.
 *
 * Entidade de leitura de schema alheio — nenhuma migration a cria (R2).
 */
@Entity({
    name: 'MLSTTRANSACAO'
})
export class MlStTransacao {

    @PrimaryColumn({
        type: 'int',
        name: 'IDSTTRANSACAO'
    })
    idStTransacao: number;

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
