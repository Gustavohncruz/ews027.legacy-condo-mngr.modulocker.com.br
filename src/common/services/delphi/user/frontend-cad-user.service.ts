import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { DataSource, QueryRunner } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto, UsuarioMcmVinculoDto } from 'src/common/controllers/frontend-cad-user/type/frontend-cad-user.dto';
import { InjectDataSource } from '@nestjs/typeorm';
import { DatabaseConnection } from 'src/common/constants/database-con-names';

@Injectable()
export class FrontendCadUserService {
    private readonly logger = new Logger(FrontendCadUserService.name);

    constructor(
        @InjectDataSource(DatabaseConnection.Legacy)
        private readonly dataSource: DataSource,

        private readonly httpService: HttpService,
    ) { }

    async findAll(query: FilterUsuarioDto) {
        const page = Math.max(1, query.page ?? 1);
        const limit = Math.min(200, Math.max(1, query.limit ?? 50));
        const offset = (page - 1) * limit;
        const filter = query.filter?.trim() ?? '';

        const params: any[] = [];
        let whereClause = '';

        if (filter !== '') {
            const numericId = Number.isInteger(Number(filter)) ? Number(filter) : -1;
            const likeTerm = `%${filter}%`;
            params.push(numericId, likeTerm, likeTerm, likeTerm, likeTerm);

            whereClause = `
        WHERE (
          U.IDUSUARIO = @0 OR
          U.NMUSUARIO LIKE @1 OR
          U.TELEFONE LIKE @2 OR
          CAST(U.UUIDUSUARIO AS VARCHAR(36)) LIKE @3 OR
          ST.NOME LIKE @4
        )
      `;
        }

        const offsetIdx = params.length;
        const limitIdx = params.length + 1;
        params.push(offset, limit);

        const sql = `
      SELECT
        U.IDUSUARIO AS idUsuario,
        U.NMUSUARIO AS nmUsuario,
        U.TELEFONE AS telefone,
        U.SYSTEMOP AS systemOp,
        U.VERSIONOP AS versionOp,
        U.STUSUARIO AS stUsuario,
        ST.NOME AS situacao,
        U.DTUPDATE AS dtUpdate,
        U.UUIDUSUARIO AS uuidUsuario,
        ISNULL(U.FLCADEIRANTE, 0) AS flCadeirante,
        CASE ISNULL(U.FLCADEIRANTE, 0) WHEN 0 THEN 'NAO' ELSE 'SIM' END AS flCadeiranteStr,
        ISNULL(U.NOTIFYWPP, 0) AS notifyWpp,
        CASE ISNULL(U.NOTIFYWPP, 0) WHEN 0 THEN 'NAO' ELSE 'SIM' END AS notifyWppStr,
        (SELECT MIN(DTACAO) FROM MLLOG WHERE MLLOG.ID = U.IDUSUARIO) AS dtInc,
        COUNT(*) OVER() AS totalRecords
      FROM MLUSUARIO U
      JOIN MLSTUSUARIO ST ON ISNULL(U.STUSUARIO, 0) = ST.IDSTUSUARIO
      ${whereClause}
      ORDER BY U.IDUSUARIO DESC
      OFFSET @${offsetIdx} ROWS FETCH NEXT @${limitIdx} ROWS ONLY
    `;

        const rows = await this.dataSource.query(sql, params);
        const total = rows.length > 0 ? Number(rows[0].totalRecords) : 0;

        return {
            data: rows.map(({ totalRecords, ...item }) => item),
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async findOne(idUsuario: number) {
        const [usuario] = await this.dataSource.query(
            `SELECT
        IDUSUARIO AS idUsuario, NMUSUARIO AS nmUsuario, TELEFONE AS telefone,
        SYSTEMOP AS systemOp, VERSIONOP AS versionOp, STUSUARIO AS stUsuario,
        DTUPDATE AS dtUpdate, FLCADEIRANTE AS flCadeirante, NOTIFYWPP AS notifyWpp,
        UUIDUSUARIO AS uuidUsuario, IDPARENTMCM AS idParentMcm
      FROM MLUSUARIO
      WHERE IDUSUARIO = @0`,
            [idUsuario],
        );

        if (!usuario) {
            throw new NotFoundException(`Usuário ${idUsuario} não encontrado.`);
        }

        const mcms = await this.dataSource.query(
            `SELECT
        MCM.IDMCM AS idMcm, MCM.DSMCM AS dsMcm, MCM.IP AS ip,
        UE.IDENDERECO AS idEndereco,
        ISNULL(GU.FLUSERADM, 0) AS flUserAdm,
        GU.IDGRUPOUSUARIO AS idGrupoUsuario,
        GU.STUSUARIO AS stUsuario,
        ST.NOME AS statusNome,
        GU.UUIDUSUARIOMCM AS uuidUsuarioMcm
      FROM MLGRUPOUSUARIO_MLUSUARIO GU
      JOIN MLSTUSUARIO ST ON ISNULL(GU.STUSUARIO, 0) = ST.IDSTUSUARIO
      JOIN MLGRUPOUSUARIO GRUS ON GRUS.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO
      JOIN MLUNIDADELOGICA UL ON GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
      JOIN MLMODULE MD ON UL.IDMODULE = MD.IDMODULE
      JOIN MLMCM MCM ON MD.IDMCM = MCM.IDMCM
      JOIN MLUSUARIO_MLENDERECO UE ON UE.IDUSUARIO = GU.IDUSUARIO AND UE.IDMCM = MCM.IDMCM
      WHERE GU.IDUSUARIO = @0`,
            [idUsuario],
        );

        const complementos = await this.dataSource.query(
            `SELECT DISTINCT
        C.IDCOMPLEMENTO AS idComplemento,
        C.IDENDERECO AS idEndereco,
        C.IDTIPOCOMPLEMENTO AS idTipoComplemento,
        T.DSCOMPLEMENTO AS dsComplemento,
        C.ORDEM AS ordem,
        UPPER(C.VLCOMPLEMENTO) AS vlComplemento,
        UE.IDMCM AS idMcm
      FROM MLCOMPLEMENTO C
      JOIN MLTIPOCOMPLEMENTO T ON C.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO
      JOIN MLUSUARIO_MLENDERECO UE ON UE.IDENDERECO = C.IDENDERECO
      WHERE UE.IDUSUARIO = @0
      ORDER BY C.ORDEM`,
            [idUsuario],
        );

        return {
            ...usuario,
            mcms: mcms.map((mcm: any) => ({
                ...mcm,
                complementos: complementos.filter((c: any) => c.idMcm === mcm.idMcm),
            })),
        };
    }

    async create(dto: CreateUsuarioDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        let idUsuario: number;
        const mcmsParaSincronizar: number[] = [];

        try {
            const idParentMcm = dto.mcms[0].idMcm;

            const [insertedUser] = await queryRunner.query(
                `INSERT INTO MLUSUARIO (
          NMUSUARIO, TELEFONE, FLCADEIRANTE, NOTIFYWPP, STUSUARIO,
          TOKEN, IDPARENTMCM, DTUPDATE
        )
        OUTPUT INSERTED.IDUSUARIO AS idUsuario
        VALUES (@0, @1, @2, @3, @4, 'INTEGRADOR', @5, GETUTCDATE())`,
                [
                    dto.nmUsuario,
                    dto.telefone,
                    dto.flCadeirante ?? 0,
                    dto.notifyWpp ?? 0,
                    dto.stUsuario ?? 0,
                    idParentMcm,
                ],
            );

            idUsuario = insertedUser.idUsuario;

            for (const vinculo of dto.mcms) {
                await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                mcmsParaSincronizar.push(vinculo.idMcm);
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

        // Disparo pós-commit equivalente ao SendCommand do Delphi
        await this.notificarMcms(mcmsParaSincronizar);

        return this.findOne(idUsuario);
    }

    async update(idUsuario: number, dto: UpdateUsuarioDto) {
        await this.findOne(idUsuario);

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        const mcmsParaSincronizar: number[] = [];

        try {
            await queryRunner.query(
                `UPDATE MLUSUARIO SET
          NMUSUARIO = COALESCE(@0, NMUSUARIO),
          TELEFONE = COALESCE(@1, TELEFONE),
          FLCADEIRANTE = COALESCE(@2, FLCADEIRANTE),
          NOTIFYWPP = COALESCE(@3, NOTIFYWPP),
          STUSUARIO = COALESCE(@4, STUSUARIO),
          DTUPDATE = GETUTCDATE()
        WHERE IDUSUARIO = @5`,
                [
                    dto.nmUsuario ?? null,
                    dto.telefone ?? null,
                    dto.flCadeirante ?? null,
                    dto.notifyWpp ?? null,
                    dto.stUsuario ?? null,
                    idUsuario,
                ],
            );

            if (dto.mcms?.length) {
                for (const vinculo of dto.mcms) {
                    await this.upsertVinculoMcm(queryRunner, idUsuario, vinculo);
                    mcmsParaSincronizar.push(vinculo.idMcm);
                }
            }

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

        await this.notificarMcms(mcmsParaSincronizar);

        return this.findOne(idUsuario);
    }

    /**
     * Reproduz a lógica completa de fduMCM + fduComplemento + MLUSUARIOADMACESSO
     */
    private async upsertVinculoMcm(
        queryRunner: QueryRunner,
        idUsuario: number,
        vinculo: UsuarioMcmVinculoDto,
    ) {
        let idEnderecoUsuario: number;

        if (vinculo.uuidUsuarioMcm) {
            await queryRunner.query(
                `UPDATE MLGRUPOUSUARIO_MLUSUARIO
         SET FLUSERADM = @0, STUSUARIO = @1
         WHERE UUIDUSUARIOMCM = @2`,
                [vinculo.flUserAdm, vinculo.stUsuario, vinculo.uuidUsuarioMcm],
            );

            const [ue] = await queryRunner.query(
                `SELECT IDENDERECO AS idEndereco
         FROM MLUSUARIO_MLENDERECO
         WHERE IDUSUARIO = @0 AND IDMCM = @1`,
                [idUsuario, vinculo.idMcm],
            );
            idEnderecoUsuario = ue.idEndereco;
        } else {
            await queryRunner.query(
                `INSERT INTO MLGRUPOUSUARIO_MLUSUARIO (IDGRUPOUSUARIO, IDUSUARIO, FLUSERADM, STUSUARIO)
         VALUES (@0, @1, @2, @3)`,
                [vinculo.idGrupoUsuario, idUsuario, vinculo.flUserAdm, vinculo.stUsuario],
            );

            // Clona o endereço base do MCM para o usuário
            const [insertedEnd] = await queryRunner.query(
                `INSERT INTO MLENDERECO (IDCIDADE, LOGRADOURO, NUMERO, COMPLEMENTO, BAIRRO, CEP)
         OUTPUT INSERTED.IDENDERECO AS idEndereco
         SELECT E.IDCIDADE, E.LOGRADOURO, E.NUMERO, E.COMPLEMENTO, E.BAIRRO, E.CEP
         FROM MLMCM M
         JOIN MLENDERECO E ON E.IDENDERECO = M.IDENDERECO
         WHERE M.IDMCM = @0`,
                [vinculo.idMcm],
            );

            idEnderecoUsuario = insertedEnd.idEndereco;

            await queryRunner.query(
                `INSERT INTO MLUSUARIO_MLENDERECO (IDENDERECO, IDUSUARIO, IDMCM)
         VALUES (@0, @1, @2)`,
                [idEnderecoUsuario, idUsuario, vinculo.idMcm],
            );
        }

        // Regra de acesso administrativo (7 dias da semana, 00:00 às 23:59)
        if (vinculo.flUserAdm === 1) {
            const [existsAdm] = await queryRunner.query(
                `SELECT TOP 1 1 AS ok FROM MLUSUARIOADMACESSO
         WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`,
                [idUsuario, vinculo.idGrupoUsuario],
            );

            if (!existsAdm) {
                for (let dia = 1; dia <= 7; dia++) {
                    await queryRunner.query(
                        `INSERT INTO MLUSUARIOADMACESSO (IDUSUARIO, IDGRUPOUSUARIO, DIASEMANA, INICIO, FIM)
             VALUES (@0, @1, @2, '00:00', '23:59')`,
                        [idUsuario, vinculo.idGrupoUsuario, String(dia)],
                    );
                }
            }
        } else {
            await queryRunner.query(
                `DELETE FROM MLUSUARIOADMACESSO
         WHERE IDUSUARIO = @0 AND IDGRUPOUSUARIO = @1`,
                [idUsuario, vinculo.idGrupoUsuario],
            );
        }

        // Persistência dos complementos (fduComplemento)
        for (const comp of vinculo.complementos) {
            if (comp.idComplemento) {
                await queryRunner.query(
                    `UPDATE MLCOMPLEMENTO SET VLCOMPLEMENTO = @0
           WHERE IDCOMPLEMENTO = @1`,
                    [comp.vlComplemento, comp.idComplemento],
                );
            } else {
                await queryRunner.query(
                    `INSERT INTO MLCOMPLEMENTO (IDENDERECO, IDTIPOCOMPLEMENTO, VLCOMPLEMENTO, ORDEM)
           VALUES (@0, @1, @2, @3)`,
                    [idEnderecoUsuario, comp.idTipoComplemento, comp.vlComplemento, comp.ordem],
                );
            }
        }
    }

    /**
     * Notifica cada locker via /v1/mlproxy/action após o commit
     */
    private async notificarMcms(idsMcm: number[]) {
        const uniqueIds = [...new Set(idsMcm)];
        if (!uniqueIds.length) return;

        const mcms: Array<{ idMcm: number; ip: string }> = await this.dataSource.query(
            `SELECT IDMCM AS idMcm, IP AS ip FROM MLMCM WHERE IDMCM IN (${uniqueIds.join(',')}) AND IP IS NOT NULL`,
        );

        await Promise.allSettled(
            mcms.map(async (mcm) => {
                const tid = Math.floor(Math.random() * 2_147_483_647);
                const url = `http://${mcm.ip}/v1/mlproxy/action`;
                const body = { tid, action: 0, args: {} };

                try {
                    await firstValueFrom(this.httpService.post(url, body, { timeout: 5000 }));
                } catch (err) {
                    const message = err instanceof Error ? err.message : String(err);
                    this.logger.warn(`Falha ao sincronizar MCM ${mcm.idMcm} (${mcm.ip}): ${message}`);
                }

            }),
        );
    }

    // --- Endpoints de Lookup para o React ---

    async listMcmsAtivos() {
        return this.dataSource.query(
            `SELECT DISTINCT
        MCM.IDMCM AS idMcm, MCM.DSMCM AS dsMcm, MCM.IDENDERECO AS idEndereco,
        GRUS.IDGRUPOUSUARIO AS idGrupoUsuario
      FROM MLMCM MCM
      JOIN MLENDERECO E ON MCM.IDENDERECO = E.IDENDERECO
      JOIN MLMODULE MD ON MD.IDMCM = MCM.IDMCM
      JOIN MLUNIDADELOGICA UL ON UL.IDMODULE = MD.IDMODULE
      JOIN MLGRUPOUSUARIO GRUS ON GRUS.IDUNIDADELOGICA = UL.IDUNIDADELOGICA
      WHERE MCM.IP IS NOT NULL AND MCM.STMCM = 0
      ORDER BY MCM.DSMCM`,
        );
    }

    async getComplementosConfigMcm(idMcm: number) {
        const tipos = await this.dataSource.query(
            `SELECT
        TC.IDTIPOCOMPLEMENTO AS idTipoComplemento,
        TC.ORDEM AS ordem,
        T.DSCOMPLEMENTO AS dsComplemento,
        M.IDENDERECO AS idEndereco
      FROM MLMCM M
      JOIN MLMCM_MLTIPOCOMPLEMENTO TC ON M.IDMCM = TC.IDMCM
      JOIN MLTIPOCOMPLEMENTO T ON TC.IDTIPOCOMPLEMENTO = T.IDTIPOCOMPLEMENTO
      WHERE M.IDMCM = @0
      ORDER BY TC.ORDEM`,
            [idMcm],
        );

        if (!tipos.length) return [];

        const idEndereco = tipos[0].idEndereco;
        const padroes = await this.dataSource.query(
            `SELECT IDTIPOCOMPLEMENTO AS idTipoComplemento, VLCOMPLEMENTO AS vlComplemento
       FROM MLMCM_COMPLEMENTOPADRAO
       WHERE IDENDERECO = @0
       ORDER BY VLCOMPLEMENTO`,
            [idEndereco],
        );

        return tipos.map((t: any) => ({
            idTipoComplemento: t.idTipoComplemento,
            dsComplemento: t.dsComplemento,
            ordem: t.ordem,
            valoresPadrao: padroes
                .filter((p: any) => p.idTipoComplemento === t.idTipoComplemento)
                .map((p: any) => p.vlComplemento),
        }));
    }

    async listStatusUsuario() {
        return this.dataSource.query(
            `SELECT IDSTUSUARIO AS idStUsuario, NOME AS nome FROM MLSTUSUARIO ORDER BY IDSTUSUARIO`,
        );
    }
}