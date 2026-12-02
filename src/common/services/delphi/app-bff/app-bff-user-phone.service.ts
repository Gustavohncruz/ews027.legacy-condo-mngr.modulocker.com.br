import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import {
    AppUserPhoneChangeRequest,
    AppUserPhoneChangeResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-user/app-user-phone-change.interface";

/** O corpo nao serve: telefone curto ou numero que ja e de outro morador. */
export class AppUserPhoneRefusedError extends Error {}

/** O legado nao conhece o morador — a fachada de uniao segue para a plataforma nova. */
export class AppUserPhoneUnknownError extends Error {}

/**
 * A troca do telefone do destinatario, vinda do
 * `PATCH /api_mobile/clientUserUpdateFoneApp`.
 *
 * Reproduz `TClientUserNewDest.UpdateFoneAdmApp`
 * (`Model.clientUser.pas:4634`), que e a tela em que o sindico edita o telefone
 * de outra pessoa. La a funcao inteira e um piso de dez digitos e um `UPDATE` —
 * **sem codigo por SMS e sem conferir quem pediu**. E o mesmo recorte aqui, de
 * proposito: essa folga e do contrato do app, e nao desta porta.
 *
 * Nao mexe em `ADDTOKEN` nem em `SMSTOKEN`, como la: quem sorteia codigo e o
 * `UpdateFone`, que e outra tela — a do proprio morador trocando de numero.
 *
 * **Diferente do Delphi, recusa o numero que ja e de outro morador**, como a
 * plataforma nova recusa (`Telefone ja e de outro morador`). Dois cadastros com
 * o mesmo numero deixam um deles sem ativacao: a busca por telefone acha so um.
 */
@Injectable()
export class AppBffUserPhoneService {

    private readonly logger = new Logger(AppBffUserPhoneService.name);

    /** O mesmo piso do Delphi. Telefone menor que isso nao e telefone. */
    private static readonly MIN_PHONE_LENGTH = 10;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
    ) { }

    async changePhone(request: AppUserPhoneChangeRequest): Promise<AppUserPhoneChangeResult> {

        const phone = (request?.phone ?? '').replace(/\D/g, '');

        if (phone.length < AppBffUserPhoneService.MIN_PHONE_LENGTH)
            throw new AppUserPhoneRefusedError('Telefone Invalido');

        const idUsuario = Number(request?.idUsuario);

        if (!idUsuario) throw new AppUserPhoneRefusedError('Usuario nao informado.');

        const atual = await this.currentPhone(idUsuario);

        if (atual !== phone) await this.assertFree(phone, idUsuario);

        /**
         * `IDUSUARIOREST` sai com o proprio morador, como no `appUserSave`
         * daqui: o canal nao carrega quem operou a tela, e inventar um autor
         * seria pior que registrar o dono do cadastro.
         */
        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET TELEFONE = @0, IDUSUARIOREST = @1, IDREST = 2
            WHERE IDUSUARIO = @1
        `, [phone, idUsuario]);

        this.logger.log(`Telefone do morador ${idUsuario} trocado pelo app`);

        return { idUsuario };
    }

    /** O Delphi grava direto e nao acusa nada; sem esta guarda a tela mentiria. */
    private async currentPhone(idUsuario: number): Promise<string> {

        const rows = await this.dataSource.query(
            `SELECT IDUSUARIO, TELEFONE FROM MLUSUARIO WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!rows?.length) throw new AppUserPhoneUnknownError('Usuario nao localizado.');

        return String(rows[0].TELEFONE ?? '');
    }

    /**
     * O mesmo recorte do `residentByPhone` da ativacao (`NMUSUARIO IS NOT NULL`):
     * e com ele que a ativacao escolheria um dos dois.
     */
    private async assertFree(phone: string, idUsuario: number): Promise<void> {

        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0 AND IDUSUARIO <> @1 AND NMUSUARIO IS NOT NULL
        `, [phone, idUsuario]);

        if (rows?.length) throw new AppUserPhoneRefusedError('Telefone ja e de outro morador');
    }
}
