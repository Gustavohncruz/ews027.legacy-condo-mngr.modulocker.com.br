import { Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { createHash, randomInt } from "crypto";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { BusSmsService } from "src/components/ec016.message.bus.modulocker.com.br/app-bff/bus-sms.service";
import { UserIdentityService } from "src/common/services/delphi/user/user-identity.service";
import { TestSupportCodeStore } from "src/common/services/test-support/test-support-code.store";
import {
    UserAddToMcmRequest,
    UserAddToMcmResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/user/user-add-to-mcm.interface";
import {
    AppActivationResendRequest,
    AppActivationResendResult,
    AppActivationStartRequest,
    AppActivationStartResult,
} from "src/components/ec016.message.bus.modulocker.com.br/ews027/app-activation/app-activation.interface";

/** O modulocker do QRCode nao tem sindico cadastrado. */
export class ActivationMcmWithoutManagerError extends Error {}

/** O codigo apresentado nao existe, ou o condominio nao tem a validade. */
export class ActivationNotFoundError extends Error {}

/** O codigo existe e passou da janela do condominio. */
export class ActivationExpiredError extends Error {}

/** O morador existe, mas o vinculo dele esta bloqueado ou excluido. */
export class ActivationBlockedError extends Error {}

/** O telefone e de quem nao tem o app de gestao habilitado. */
export class ActivationNotManagerError extends Error {}

/** O que o cadastro do modulocker define para quem entra por ele. */
interface McmEnrollment {
    idGrupoUsuario: number;
    idCidade: number;
    logradouro: string;
    numero: string;
    bairro: string;
    cep: string;
    automaticApprove: boolean;
}

/**
 * O cadastro do morador pelo QRCode do modulocker, na base legada.
 *
 * Reproduz `TClientUserNewDest.NewUserFromQRCODE`
 * (`Model.clientUser.pas:3504`) e `TClientUserNewDest.Check`
 * (`Model.clientUser.pas:3005`), que sao os dois passos que o app faz entre ler
 * o QRCode e ver a tela de complementos.
 *
 * O endereco e os complementos do morador **nascem aqui**, vazios, copiados do
 * cadastro do sindico daquele modulocker. E o que faz o passo seguinte devolver
 * um `MCMLIST` com `ENDECOMPL`, sem o qual o app recusa a resposta
 * (`_userIsValid`, `user_register_controller.dart:328`).
 */
@Injectable()
export class AppBffActivationService {

    private readonly logger = new Logger(AppBffActivationService.name);

    /** `MLMCMPARAMETER` com a janela de validade do codigo, em minutos. */
    private static readonly VALIDITY_PARAMETER = 'VALIDITY ADD USER TOKEN';

    /** Estado do vinculo: 0 aprovado, 4 aguardando o sindico. */
    private static readonly STATUS_ACTIVE = 0;
    private static readonly STATUS_WAITING = 4;

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,
        private readonly sms: BusSmsService,
        private readonly userIdentity: UserIdentityService,
        private readonly testSupportCodes: TestSupportCodeStore,
    ) { }

    /**
     * O morador que **ja existe** entrando num modulocker novo.
     *
     * E o `AddUserToMCM` do Delphi (`Model.clientUser.pas:2909`): acha o grupo
     * daquele modulocker, cria ou reativa o vinculo, e deixa o endereco e os
     * complementos vazios prontos — os valores chegam no `PUT clientUserApp`.
     *
     * A diferenca para o `start` e o que **nao** acontece aqui: nao ha codigo
     * nem SMS. O morador ja esta logado; o codigo pertence ao cadastro, e nao a
     * entrada num condominio a mais.
     *
     * A identidade sai do `ensureByPhone`, que reaproveita a linha do telefone
     * ou a cria — o morador pode estar chegando da plataforma nova e ainda nao
     * existir aqui. O empate e da conta da plataforma nova, quando o telefone
     * tem uma: o vinculo vai para o `IDUSUARIO` que o app carrega, e nao para a
     * linha do ultimo destinatario sincronizado.
     */
    async addToMcm(request: UserAddToMcmRequest): Promise<UserAddToMcmResult> {

        const enrollment = await this.readEnrollment(request.idMcm);

        const idDaConta = await this.userIdentity.accountOwnerOf(request.phone);

        const identidade = await this.userIdentity.ensureByPhone({
            phone: request.phone,
            guid: request.guid,
            ...(idDaConta && { idUsuario: idDaConta }),
        });

        const jaVinculado = await this.isLinked(identidade.idUsuario, enrollment.idGrupoUsuario);

        await this.linkGroup(identidade.idUsuario, enrollment);

        const idEndereco = await this.ensureAddress(identidade.idUsuario, request.idMcm, enrollment);

        await this.ensureComplements(idEndereco, request.idMcm);

        this.logger.log(`Morador ${identidade.idUsuario} ${jaVinculado ? 'ja estava' : 'entrou'} no modulocker ${request.idMcm}`);

        return { idUsuario: identidade.idUsuario, guid: identidade.guid, alreadyLinked: jaVinculado };
    }

    /** Se o morador ja pertencia aquele grupo antes desta chamada. */
    private async isLinked(idUsuario: number, idGrupoUsuario: number): Promise<boolean> {

        const rows = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, idGrupoUsuario]);

        return !!rows?.length;
    }

    async start(request: AppActivationStartRequest): Promise<AppActivationStartResult> {

        const enrollment = await this.readEnrollment(request.idMcm);

        const code = AppBffActivationService.newCode();

        const idUsuario = await this.upsertUser(request.phone, request.idMcm, code);

        await this.linkGroup(idUsuario, enrollment);

        const idEndereco = await this.ensureAddress(idUsuario, request.idMcm, enrollment);

        await this.ensureComplements(idEndereco, request.idMcm);

        await this.sendCode(request.phone, code);

        return { queued: true };
    }

    /**
     * Reenvia o codigo para quem **ja tem cadastro**.
     *
     * Reproduz dois caminhos do Delphi que fazem a mesma escrita e diferem so em
     * quem recebe o codigo:
     *
     * - `TclientUserToken.UpdateSMSTokenByPhone` — o destinatario que ja existe,
     *   achado pelo telefone;
     * - `TClientUserNewDest.UpdateFone` — a troca de numero, em que o
     *   `IDUSUARIO` diz de quem e o cadastro e o codigo vai para o numero
     *   **novo**.
     *
     * O hash e sempre sobre o telefone que **recebeu** a mensagem, e nao sobre o
     * que esta gravado: na troca de numero e o novo que o morador vai digitar de
     * volta.
     *
     * Com `manager` o pedido e o login do app de gestao, e o cadastro sai do
     * `managerByPhone` — que ja recusa quem nao tem o app habilitado e quem nao
     * tem vinculo ativo. A escrita e o envio sao os mesmos.
     */
    async resend(request: AppActivationResendRequest): Promise<AppActivationResendResult> {

        const phone = String(request?.phone ?? '');

        if (!phone) throw new ActivationNotFoundError('Telefone nao informado');

        const isPhoneChange = Boolean(request?.idUsuario);

        let idUsuario: number;

        if (isPhoneChange) {
            idUsuario = Number(request.idUsuario);
        } else if (request?.manager) {
            idUsuario = await this.managerByPhone(phone);
        } else {
            idUsuario = await this.residentByPhone(phone);

            /**
             * A recusa por vinculo inativo e so do caminho por telefone, como no
             * Delphi: na troca de numero quem pede ja passou pelo login.
             */
            await this.assertActive(idUsuario);
        }

        const code = AppBffActivationService.newCode();

        await this.writeToken(idUsuario, phone, code, !isPhoneChange);

        await this.sendCode(phone, code);

        this.logger.log(`Codigo de ativacao reenviado para o usuario ${idUsuario}`);

        return { queued: true };
    }

    /**
     * O morador por tras do telefone.
     *
     * Vale a mesma ordem do `SQL_CLIENTEUSERBYFONE`: entre cadastros repetidos
     * ganha o de menor `STUSUARIO` e, empatado, o mais recente — sem isso o
     * reenvio cai num cadastro bloqueado. O `NMUSUARIO IS NOT NULL` do Delphi
     * fica: cadastro sem nome e pedido de ativacao pela metade, e para ele o
     * caminho e o do QRCode.
     *
     * O empate e da conta da plataforma nova, quando o telefone tem uma: o
     * codigo vai para o `IDUSUARIO` que o app carrega, e nao para a linha do
     * ultimo destinatario sincronizado.
     */
    private async residentByPhone(phone: string): Promise<number> {

        const idDaConta = await this.userIdentity.accountOwnerOf(phone);

        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0 AND NMUSUARIO IS NOT NULL
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, idDaConta]);

        if (!rows?.length) throw new ActivationNotFoundError('Telefone nao cadastrado');

        return Number(rows[0].IDUSUARIO);
    }

    /**
     * O gestor por tras do telefone, para o login do app de gestao.
     *
     * Reproduz `TclientUserToken.UpdateSMSTokenByPhoneADM`
     * (`Model.clientUser.pas:2502`): as linhas saem por vinculo, e vale a
     * **primeira** com cadastro e vinculo ativos. A ordem e a do Delphi.
     *
     * **O `FLMANAGEMENTAPP` conferido e o da linha em que o laco parou**, e o
     * laco para na primeira ativa ou passa da ultima — o cursor do FireDAC
     * fica na ultima linha. Por isso a recusa por app nao habilitado vem antes
     * da recusa por inativo: quem nao tem vinculo ativo e cuja ultima linha
     * nao tem o app recebe `403`, e nao `204`.
     */
    private async managerByPhone(phone: string): Promise<number> {

        const rows: {
            IDUSUARIO: number;
            FLMANAGEMENTAPP: number;
            STUSUARIO: number;
            GRUS_STUSUARIO: number;
        }[] = await this.dataSource.query(`
            SELECT U.TELEFONE, U.IDUSUARIO, ISNULL(GRUS.FLUSERADM, 0) FLUSERADM,
                   ISNULL(GRUS.FLMANAGEMENTAPP, 0) FLMANAGEMENTAPP,
                   ISNULL(U.STUSUARIO, 0) STUSUARIO, ISNULL(GRUS.STUSUARIO, 0) GRUS_STUSUARIO
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUSUARIO = U.IDUSUARIO )
            WHERE U.TELEFONE = @0 AND U.NMUSUARIO IS NOT NULL
            GROUP BY U.TELEFONE, U.IDUSUARIO, ISNULL(GRUS.FLUSERADM, 0), ISNULL(GRUS.FLMANAGEMENTAPP, 0),
                     ISNULL(U.STUSUARIO, 0), ISNULL(GRUS.STUSUARIO, 0)
            ORDER BY ISNULL(U.STUSUARIO, 0) ASC, ISNULL(GRUS.FLUSERADM, 0) DESC,
                     ISNULL(GRUS.STUSUARIO, 0) ASC, U.IDUSUARIO DESC
        `, [phone]);

        if (!rows?.length) throw new ActivationNotFoundError('Telefone nao cadastrado');

        const active = rows.find((row) =>
            Number(row.STUSUARIO) === 0 && Number(row.GRUS_STUSUARIO) === 0);

        const current = active ?? rows[rows.length - 1];

        if (Number(current.FLMANAGEMENTAPP) !== 1)
            throw new ActivationNotManagerError('App do Gestor nao foi habilitado');

        if (!active) throw new ActivationBlockedError('Usuario inativo');

        return Number(active.IDUSUARIO);
    }

    /**
     * Vinculo em `2`, `3` ou `5` e cadastro excluido, bloqueado ou recusado: nao
     * reenvia.
     *
     * O Delphi apaga o recusado (`setRefused` -> `DELETEUSER`), e la o "Ja sou
     * associado" termina em "sem conta". Este gate tem o mesmo efeito na tela
     * sem apagar dado.
     */
    private async assertActive(idUsuario: number): Promise<void> {

        const rows = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO
            WHERE IDUSUARIO = @0 AND ISNULL(STUSUARIO, 0) NOT IN (2, 3, 5)
        `, [idUsuario]);

        if (!rows?.length) throw new ActivationBlockedError('Usuario inativo');
    }

    /**
     * Grava o pedido no proprio morador.
     *
     * `TOKENEMERGENCIAL` guarda o codigo em claro, e a troca de numero nao mexe
     * nele: e campo de abertura de emergencia, o `UpdateFone` do Delphi nao o
     * toca, e sobrescreve-lo ali seria efeito que o legado nao tem.
     */
    private async writeToken(
        idUsuario: number,
        phone: string,
        code: string,
        keepEmergencyCode: boolean,
    ): Promise<void> {

        const tokenHash = createHash('sha256').update(`${phone}${code}`).digest('hex');

        const emergency = keepEmergencyCode ? ', TOKENEMERGENCIAL = @3' : '';

        const parameters: unknown[] = [tokenHash, idUsuario, 2];

        if (keepEmergencyCode) parameters.push(code);

        await this.dataSource.query(`
            UPDATE MLUSUARIO
            SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDREST = @2${emergency}
            WHERE IDUSUARIO = @1
        `, parameters);
    }

    /**
     * O codigo do SMS: seis digitos de **0 a 8**.
     *
     * O `System.Random(9)` do Delphi sorteia `0..8`, e nao `0..9` — o nove
     * nunca sai. Nao e detalhe de gosto: o morador digita o que recebeu, e o
     * conjunto de codigos possiveis precisa ser o mesmo que gerou o hash que
     * ja esta gravado nos cadastros em andamento.
     */
    private static newCode(): string {

        let code = '';

        for (let index = 0; index < 6; index += 1) code += randomInt(9);

        return code;
    }

    /**
     * O que o modulocker define para quem entra por ele: o grupo, o endereco de
     * instalacao e se a aprovacao do sindico e automatica.
     *
     * Sai do cadastro do **sindico** daquele modulocker, e nao do modulocker em
     * si — e por isso que modulocker sem sindico ativo nao aceita cadastro
     * nenhum, como no Delphi.
     *
     * O endereco e o do sindico **naquele** modulocker (`MD.IDMCM = UE.IDMCM`,
     * `Model.clientUser.pas:3951` e `:4454`): sindico de mais de um condominio
     * tem um endereco em cada, e sem o filtro o morador levava o de outro.
     * Com varios sindicos vale o de menor `IDUSUARIO`: o `DISTINCT` do Delphi
     * comeca por `U.IDUSUARIO`, e e nessa ordem que o SQL Server o devolve.
     */
    private async readEnrollment(idMcm: number): Promise<McmEnrollment> {

        const rows = await this.dataSource.query(`
            SELECT DISTINCT U.IDUSUARIO, GRUS.IDGRUPOUSUARIO, E.IDCIDADE, E.LOGRADOURO, E.NUMERO,
                   E.BAIRRO, E.CEP, MC.APROVACAOAUTOMATICA
            FROM MLUSUARIO U
                JOIN MLUSUARIO_MLENDERECO UE ON ( UE.IDUSUARIO = U.IDUSUARIO )
                JOIN MLENDERECO E ON ( E.IDENDERECO = UE.IDENDERECO )
                JOIN MLGRUPOUSUARIO_MLUSUARIO GU ON ( GU.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GRUS ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL ON ( GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD ON ( UL.IDMODULE = MD.IDMODULE )
                JOIN MLMCM MC ON ( MD.IDMCM = MC.IDMCM )
            WHERE U.STUSUARIO <> 2 AND GU.FLUSERADM = 1 AND MD.IDMCM = @0 AND MD.IDMCM = UE.IDMCM
            ORDER BY U.IDUSUARIO
        `, [idMcm]);

        if (!rows?.length)
            throw new ActivationMcmWithoutManagerError(
                'Nenhum usuario administrador encontrado para o modulocker',
            );

        const row = rows[0];

        return {
            idGrupoUsuario: Number(row.IDGRUPOUSUARIO),
            idCidade: Number(row.IDCIDADE),
            logradouro: row.LOGRADOURO ?? '',
            numero: row.NUMERO ?? '',
            bairro: row.BAIRRO ?? '',
            cep: row.CEP ?? '',
            automaticApprove: Number(row.APROVACAOAUTOMATICA ?? 0) === 1,
        };
    }

    /**
     * Cria o morador pendente, ou reaproveita o que ja existe com aquele
     * telefone — **nao duplica**.
     *
     * O que fica gravado nao e o codigo: `ADDTOKEN` recebe
     * `sha256(telefone + codigo)`, que e o mesmo valor que o app depois
     * apresenta no passo de conferencia e usa como usuario do Basic. O codigo
     * em claro fica so no `TOKENEMERGENCIAL` e na mensagem.
     */
    private async upsertUser(phone: string, idMcm: number, code: string): Promise<number> {

        const tokenHash = createHash('sha256').update(`${phone}${code}`).digest('hex');

        /**
         * A ordem e a do `SQL_CLIENTEUSERBYFONE`: entre varios cadastros com o
         * mesmo telefone ganha o de menor `STUSUARIO` e, empatado, o mais
         * recente. Sem ela o cadastro pode cair num usuario bloqueado. O
         * empate e da conta da plataforma nova, quando o telefone tem uma.
         */
        const idDaConta = await this.userIdentity.accountOwnerOf(phone);

        const existing = await this.dataSource.query(`
            SELECT TOP 1 IDUSUARIO FROM MLUSUARIO
            WHERE TELEFONE = @0
            ORDER BY ISNULL(STUSUARIO, 0) ASC, CASE WHEN IDUSUARIO = @1 THEN 0 ELSE 1 END, IDUSUARIO DESC
        `, [phone, idDaConta]);

        if (existing?.length) {

            const idUsuario = Number(existing[0].IDUSUARIO);

            await this.dataSource.query(`
                UPDATE MLUSUARIO
                SET ADDTOKEN = @0, DTTOKEN = GETUTCDATE(), IDPARENTMCM = @1,
                    TOKENEMERGENCIAL = @2, IDREST = 2
                WHERE IDUSUARIO = @3
            `, [tokenHash, idMcm, code, idUsuario]);

            return idUsuario;
        }

        const inserted = await this.dataSource.query(`
            INSERT INTO MLUSUARIO ( TELEFONE, ADDTOKEN, DTTOKEN, IDPARENTMCM, TOKENEMERGENCIAL, IDREST )
            VALUES ( @0, @1, GETUTCDATE(), @2, @3, 2 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [phone, tokenHash, idMcm, code]);

        const idUsuario = Number(inserted?.[0]?.ID);

        if (!idUsuario) throw new Error('Erro na gravacao do usuario');

        return idUsuario;
    }

    /**
     * O vinculo com o grupo do modulocker.
     *
     * `APROVACAOAUTOMATICA` decide o estado: `0` entra ativo, `4` entra
     * aguardando o sindico. Sao os dois estados que o app mostra — os demais
     * somem da lista de condominios.
     */
    private async linkGroup(idUsuario: number, enrollment: McmEnrollment): Promise<void> {

        const status = enrollment.automaticApprove
            ? AppBffActivationService.STATUS_ACTIVE
            : AppBffActivationService.STATUS_WAITING;

        const existing = await this.dataSource.query(`
            SELECT IDUSUARIO FROM MLGRUPOUSUARIO_MLUSUARIO WITH(NOLOCK)
            WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1
        `, [idUsuario, enrollment.idGrupoUsuario]);

        if (!existing?.length) {

            await this.dataSource.query(`
                INSERT INTO MLGRUPOUSUARIO_MLUSUARIO ( IDGRUPOUSUARIO, IDUSUARIO, STUSUARIO )
                VALUES ( @0, @1, @2 )
            `, [enrollment.idGrupoUsuario, idUsuario, status]);

            return;
        }

        /**
         * Reaproveitar o vinculo nao rebaixa quem ja estava aprovado: sem
         * aprovacao automatica o Delphi so volta para `4` quem nao esta em `0`.
         */
        const where = enrollment.automaticApprove
            ? 'WHERE IDGRUPOUSUARIO = @1 AND IDUSUARIO = @2'
            : 'WHERE IDGRUPOUSUARIO = @1 AND IDUSUARIO = @2 AND STUSUARIO <> 0';

        await this.dataSource.query(`
            UPDATE MLGRUPOUSUARIO_MLUSUARIO
            SET STUSUARIO = @0, IDREST = 2
            ${where}
        `, [status, enrollment.idGrupoUsuario, idUsuario]);
    }

    /**
     * O endereco do morador naquele modulocker, copiado do endereco de
     * instalacao. Ja existindo, reaproveita.
     */
    private async ensureAddress(
        idUsuario: number,
        idMcm: number,
        enrollment: McmEnrollment,
    ): Promise<number> {

        const existing = await this.dataSource.query(`
            SELECT IDENDERECO FROM MLUSUARIO_MLENDERECO WHERE IDUSUARIO = @0 AND IDMCM = @1
        `, [idUsuario, idMcm]);

        if (existing?.length) return Number(existing[0].IDENDERECO);

        const inserted = await this.dataSource.query(`
            INSERT INTO MLENDERECO ( LOGRADOURO, NUMERO, BAIRRO, CEP, IDCIDADE )
            VALUES ( @0, @1, @2, @3, @4 );
            SELECT SCOPE_IDENTITY() AS ID;
        `, [
            enrollment.logradouro,
            enrollment.numero,
            enrollment.bairro,
            enrollment.cep,
            enrollment.idCidade,
        ]);

        const idEndereco = Number(inserted?.[0]?.ID);

        if (!idEndereco) throw new Error('Erro na gravacao do endereco');

        await this.dataSource.query(`
            INSERT INTO MLUSUARIO_MLENDERECO ( IDENDERECO, IDUSUARIO, IDMCM )
            VALUES ( @0, @1, @2 )
        `, [idEndereco, idUsuario, idMcm]);

        return idEndereco;
    }

    /**
     * Uma linha vazia de `MLCOMPLEMENTO` por tipo do modulocker.
     *
     * Sao elas que o app recebe no passo de conferencia e preenche na tela de
     * cadastro; o `PUT /clientUserApp` depois atualiza cada uma pelo
     * `IDCOMPLEMENTO`. Sem elas o app recusa a resposta antes de mostrar a tela.
     */
    private async ensureComplements(idEndereco: number, idMcm: number): Promise<void> {

        const kinds = await this.dataSource.query(`
            SELECT DISTINCT MC.IDTIPOCOMPLEMENTO, MCMT.ORDEM
            FROM MLMCM_MLTIPOCOMPLEMENTO MC
                JOIN MLTIPOCOMPLEMENTO MT ON ( MC.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
                JOIN MLMCM_MLTIPOCOMPLEMENTO MCMT ON ( MCMT.IDTIPOCOMPLEMENTO = MT.IDTIPOCOMPLEMENTO )
            WHERE MCMT.IDMCM = @0
            ORDER BY MCMT.ORDEM
        `, [idMcm]);

        for (const kind of kinds ?? []) {

            const already = await this.dataSource.query(`
                SELECT IDCOMPLEMENTO FROM MLCOMPLEMENTO
                WHERE IDENDERECO = @0 AND IDTIPOCOMPLEMENTO = @1
            `, [idEndereco, Number(kind.IDTIPOCOMPLEMENTO)]);

            if (already?.length) continue;

            await this.dataSource.query(`
                INSERT INTO MLCOMPLEMENTO ( IDENDERECO, IDTIPOCOMPLEMENTO, IDREST )
                VALUES ( @0, @1, 2 )
            `, [idEndereco, Number(kind.IDTIPOCOMPLEMENTO)]);
        }
    }

    /**
     * O codigo sai por SMS, pelo ews003 — o mesmo caminho do ews034.
     *
     * O ews027 assumiu o papel do Delphi de disparar o codigo: quem envia e o
     * ews003, e nao mais o remetente do legado. O envio deixa de ser sincrono,
     * e instabilidade da operadora vira retentativa em vez de codigo perdido com
     * o morador esperando na tela. Nao ha escolha de canal: as duas plataformas
     * mandam SMS, e o texto e o do proprio ews003.
     */
    private async sendCode(phone: string, code: string): Promise<void> {

        await this.sms.sendActivationToken({ phone, token: code });

        await this.testSupportCodes.record(phone, code);
    }

    /**
     * Confere o codigo apresentado e devolve o usuario por tras dele.
     *
     * **A validade e do condominio**, e vem no mesmo `JOIN` que localiza o
     * usuario. Nao ha valor padrao no caminho vivo do Delphi: sem o
     * `MLMCMPARAMETER` cadastrado para aquele MCM o `JOIN` nao produz linha e a
     * resposta e a mesma de codigo inexistente. Quem migrar precisa carregar o
     * parametro por condominio, e nao escolher um padrao novo aqui.
     *
     * O token fixo embutido no Delphi (`Controller.ClientUser.pas:895`), que
     * devolve o usuario 1432 sem conferir nada, **nao se reproduz**.
     */
    async check(tokenHash: string): Promise<number> {

        const rows = await this.dataSource.query(`
            SELECT U.IDUSUARIO, U.DTTOKEN, P.VALOR
            FROM MLUSUARIO U WITH(NOLOCK)
                JOIN MLGRUPOUSUARIO_MLUSUARIO GRUS WITH(NOLOCK) ON ( GRUS.IDUSUARIO = U.IDUSUARIO )
                JOIN MLGRUPOUSUARIO GU WITH(NOLOCK) ON ( GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
                JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( GU.IDUNIDADELOGICA = UL.IDUNIDADELOGICA )
                JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
                JOIN MLMCMPARAMETER P WITH(NOLOCK) ON ( MD.IDMCM = P.IDMCM )
            WHERE U.ADDTOKEN = @0 AND P.CHAVE = @1
        `, [tokenHash, AppBffActivationService.VALIDITY_PARAMETER]);

        if (!rows?.length) throw new ActivationNotFoundError('Codigo desconhecido');

        const row = rows[0];
        const validityMinutes = Number(row.VALOR);
        const issuedAt = new Date(row.DTTOKEN);

        /**
         * `DTTOKEN` foi gravado com `GETUTCDATE()`, entao a comparacao e contra
         * o agora em UTC — o `RetornaHoraGMT()` do Delphi. Comparar com a hora
         * local expiraria o codigo tres horas cedo.
         */
        const elapsedMinutes = (Date.now() - issuedAt.getTime()) / 60_000;

        if (elapsedMinutes > validityMinutes)
            throw new ActivationExpiredError('Codigo de ativacao vencido');

        return Number(row.IDUSUARIO);
    }
}
