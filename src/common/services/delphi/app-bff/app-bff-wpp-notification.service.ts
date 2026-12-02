import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";

/**
 * A escolha do morador por receber aviso de encomenda no WhatsApp.
 *
 * So a escrita mora aqui: a leitura ja sai no `appBffUserRead`, no campo
 * `notifyWhatsapp`, que le o mesmo `MLUSUARIO.NOTIFYWPP`.
 *
 * O campo e `int` no legado, e nao booleano — nasce zerado no cadastro e o app
 * so liga e desliga.
 */
@Injectable()
export class AppBffWppNotificationService {

    private readonly logger = new Logger(AppBffWppNotificationService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Devolve `false` quando o morador nao existe no legado.
     *
     * Nao e erro: o ews044 manda a escrita para as duas plataformas, e o morador
     * que so vive na plataforma nova sempre faria uma das duas falhar.
     */
    async save(idUsuario: number, notify: boolean): Promise<boolean> {

        const rows = await this.dataSource.query(
            `SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) return false;

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET NOTIFYWPP = @1
            WHERE IDUSUARIO = @0
        `, [idUsuario, notify ? 1 : 0]);

        this.logger.log(`Aviso por WhatsApp do morador ${idUsuario}: ${notify ? 'ligado' : 'desligado'}`);

        return true;
    }
}
