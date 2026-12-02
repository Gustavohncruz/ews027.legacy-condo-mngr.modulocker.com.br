import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { CondoAdminUserCommandService } from "src/common/services/delphi/condo-admin/condo-admin-user-command.service";
import {
    Dev027RecipientCreateRequest,
    Dev027RecipientCreateResult,
} from "src/components/ec016.message.bus.modulocker.com.br/app-bff/types/test-support.interface";
import { TestSupportNotFoundError } from "./test-support.service";

/**
 * O morador cadastrado sem app, so' em dev: o convite do sindico pelo
 * backoffice (`CondoAdminUserCommandService.invite`, o `clientUserFromAdmFront`
 * do Delphi) e, em seguida, o nome, como o sindico grava na mesma tela.
 *
 * Fora do `TestSupportServiceModule` de proposito: o modulo do backoffice
 * depende do do app-BFF, que depende daquele.
 */
@Injectable()
export class TestSupportRecipientService {

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly commands: CondoAdminUserCommandService,
    ) {}

    async create(request: Dev027RecipientCreateRequest): Promise<Dev027RecipientCreateResult> {

        const [mcm] = await this.dataSource.query(`
            SELECT LOWER(CONVERT(VARCHAR(36), UUIDMCM)) uuid FROM MLMCM WITH(NOLOCK) WHERE IDMCM = @0
        `, [Number(request?.idMcm)]) ?? [];

        if (!mcm) throw new TestSupportNotFoundError('IDMCM nao existe no legado');

        const { id } = await this.commands.invite({ phone: request.phone, modulockerIds: [mcm.uuid] });

        await this.commands.update(id, { name: request.name });

        const [usuario] = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLUSUARIO WITH(NOLOCK) WHERE LOWER(CONVERT(VARCHAR(36), UUIDUSUARIO)) = @0
        `, [id]);

        return { idUsuario: Number(usuario.IDUSUARIO) };
    }
}
