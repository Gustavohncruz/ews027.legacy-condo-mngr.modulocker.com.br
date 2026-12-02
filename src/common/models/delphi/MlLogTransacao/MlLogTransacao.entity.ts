import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

/**
 * `MLLOGTRANSACAO` — trilha de eventos da transação legada (PROPOSTA §5.6.1).
 *
 * Um log = no máximo um step da encomenda importada (§5.6.4). `IDLOGTRANSACAO`
 * é a **chave de ordenação**: a trilha não é monotônica em progresso de negócio
 * (§5.6.3), então `DHLOGTRANSACAO` alimenta o `at` do step, nunca a ordem.
 *
 * Entidade de leitura de schema alheio — nenhuma migration a cria, o schema é
 * do Delphi. O leitor da importação nunca escreve aqui (R2).
 */
@Entity({
    name: 'MLLOGTRANSACAO'
})
export class MlLogTransacao {

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDLOGTRANSACAO'
    })
    idLogTransacao: number;

    /** Referencia `MLSTTRANSACAO.IDSTTRANSACAO` — catálogo de 17 status */
    @Column({
        type: 'int',
        name: 'IDSTTRANSACAO',
        nullable: true
    })
    idStTransacao: number;

    @Column({
        type: 'int',
        name: 'IDTRANSACAO',
        nullable: true
    })
    idTransacao: number;

    @Column({
        type: 'datetime',
        name: 'DHLOGTRANSACAO',
        nullable: true
    })
    dhLogTransacao: Date;

    /** Único campo de texto livre da trilha — preservado em `args` (R9) */
    @Column({
        type: 'varchar',
        length: 300,
        name: 'OBS',
        nullable: true
    })
    obs: string;

    serialize() {
        return this;
    }
}
