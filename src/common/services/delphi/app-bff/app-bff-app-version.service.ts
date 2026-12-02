import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppBffAppPlatform,
    AppBffAppVersion,
    AppBffAppVersionReadRequest,
    AppBffUserVersionSaveRequest,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/app-bff-read.interface";

/**
 * A versao do app, na base legada.
 *
 * Reproduz o `TAppVersion.GetVersion` e o `TAppUserVersion.UpdateVersion` do
 * Delphi (`Model/Model.clientUser.pas`), que servem o
 * `GET /api_mobile/versionAPP/{plataforma}` e o
 * `PATCH /api_mobile/userVersionAPP/{id}`.
 *
 * Sao duas versoes diferentes, e e facil confundi-las:
 *
 * - a **publicada** vive em `MLPARAME`, digitada a mao, e diz qual versao a loja
 *   tem e se a atualizacao e obrigatoria;
 * - a **do aparelho** vive em `MLUSUARIO.APPVERSION`, e e ela que decide se
 *   aquele aparelho entende o status de transacao novo — o legado devolve `4` no
 *   lugar de `14` para quem esta abaixo de `2.2.0`.
 */
@Injectable()
export class AppBffAppVersionService {

    private readonly logger = new Logger(AppBffAppVersionService.name);

    /** As chaves do `MLPARAME`, com a grafia exata que o Delphi consulta. */
    private static readonly keys = {
        [AppBffAppPlatform.Ios]: {
            version: 'VERSAO IOS',
            required: 'ATUALIZACAO APP IOS REQUERIDA',
        },
        [AppBffAppPlatform.Android]: {
            version: 'VERSAO ANDROID',
            required: 'ATUALIZACAO APP ANDROID REQUERIDA',
        },
    };

    /** `IDREST = 2` marca a origem da escrita como o app, como no Delphi. */
    private static readonly REST_SOURCE_APP = 2;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async readAppVersion(request: AppBffAppVersionReadRequest): Promise<AppBffAppVersion> {

        const keys = AppBffAppVersionService.keys[request.platform]
            ?? AppBffAppVersionService.keys[AppBffAppPlatform.Android];

        const [version, required] = await Promise.all([
            this.parameter(keys.version),
            this.parameter(keys.required),
        ]);

        return {
            buildNumber: version ?? '',
            updateRequired: Number(required ?? 0) > 0,
        };
    }

    /**
     * Grava a versao que aquele aparelho esta rodando.
     *
     * Sem linha afetada nao e erro: o morador pode ter sido apagado entre o boot
     * do app e esta chamada, e o app nao espera resposta nenhuma daqui.
     */
    async saveUserVersion(request: AppBffUserVersionSaveRequest): Promise<void> {

        const userId = Number(request.userId);

        await this.dataSource.query(`
            UPDATE MLUSUARIO
               SET APPVERSION = @1, IDUSUARIOREST = @0, IDREST = @2
             WHERE IDUSUARIO = @0
        `, [userId, request.version, AppBffAppVersionService.REST_SOURCE_APP]);
    }

    private async parameter(key: string): Promise<string | undefined> {

        const rows = await this.dataSource.query(
            `SELECT VALOR FROM MLPARAME WHERE CHAVE = @0`,
            [key],
        );

        if (!rows?.length) {
            this.logger.warn(`Parametro ${key} nao encontrado no MLPARAME`);
            return undefined;
        }

        return rows[0].VALOR == null ? undefined : String(rows[0].VALOR);
    }
}
