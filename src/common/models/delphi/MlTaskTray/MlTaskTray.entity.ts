import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { MlTaskTrayInterface } from "./MlTaskTray.interface";

/**
 * @brief Fila de tarefas legada (command-queue).
 *
 * O serviço legado WebServiceRestModulockerHTTP faz polling desta tabela e
 * empurra as tarefas pendentes para o dispositivo. Para propagar um novo
 * usuário ao modulocker basta inserir uma linha com TPTASK=1 (tcNotifUser) e
 * STTASK=0 (pendente).
 *
 * Observação: a coluna de chave primária (identity) é mapeada como IDTASKTRAY
 * por convenção com as demais entidades legadas. O enfileiramento é feito via
 * INSERT parametrizado (ver UserService.enqueueUserTask), portanto o nome exato
 * da PK não afeta a escrita — apenas leituras eventuais por esta entidade.
 */
@Entity({
    name: 'MLTASKTRAY'
})
export class MlTaskTray implements MlTaskTrayInterface {

    @PrimaryGeneratedColumn({
        type: 'int',
        name: 'IDTASKTRAY'
    })
    idTaskTray: number;

    @Column({
        type: 'int',
        name: 'TPTASK'
    })
    tpTask: number;

    @Column({
        type: 'int',
        name: 'STTASK'
    })
    stTask: number;

    @Column({
        type: 'int',
        name: 'IDUSUARIO'
    })
    idUsuario: number;

    @Column({
        type: 'datetime',
        name: 'DTTASK'
    })
    dtTask: Date;

    @Column({
        type: 'varchar',
        name: 'OBS',
        length: 100
    })
    obs: string;
}
