import { LegacyFilterCatalog } from "../legacy-filter/legacy-filter";

/** Alias da tabela derivada nas consultas. O catálogo abaixo depende dele. */
export const USER_LINK_ALIAS = 'L';

/**
 * Estado do vínculo em `MLGRUPOUSUARIO_MLUSUARIO.STUSUARIO`: 0 ativo,
 * 3 bloqueado, 4 aguardando o síndico. O 2 (removido) não aparece: vínculo
 * removido não é mais do condomínio.
 */
export const USER_LINK_STATES = [0, 3, 4];

/**
 * Um morador por modulocker em que ele está, com o condomínio daquele
 * modulocker.
 *
 * Um modulocker tem um grupo por unidade lógica, e o mesmo morador pode estar
 * em mais de um deles — daí o `GROUP BY`: o estado é o menor entre os grupos
 * (ativo ganha) e ele é administrador se for em algum.
 *
 * Os uuids saem como texto minúsculo, que é a forma em que chegam do ews034 e
 * da tela: comparados como `uniqueidentifier`, um uuid malformado no filtro
 * viraria erro de conversão do SQL Server em vez de lista vazia.
 *
 * `rowKey` existe para o desempate da paginação: a linha é o par (morador,
 * modulocker), e desempatar só pelo morador deixaria a ordem entre os
 * modulockers dele a critério do banco.
 *
 * `activated` é o que o equipamento usa para decidir quem entra na lista dele
 * (`U.TOKEN IS NOT NULL` no `userSearch` da porta 8090): quem foi convidado e
 * ainda não abriu o app existe aqui e não existe no armário.
 */
export const USER_LINK_SOURCE = `(
    SELECT
        U.IDUSUARIO                         idUsuario,
        LOWER(CONVERT(VARCHAR(36), U.UUIDUSUARIO)) uuidUsuario,
        U.NMUSUARIO                         name,
        U.TELEFONE                          phone,
        U.CPF                               cpf,
        U.EMAIL                             email,
        CASE WHEN ISNULL(U.TOKEN, '') = '' THEN 0 ELSE 1 END activated,
        U.DTUPDATE                          updatedAt,
        M.IDMCM                             idMcm,
        LOWER(CONVERT(VARCHAR(36), M.UUIDMCM)) uuidMcm,
        M.SNMCM                             snMcm,
        M.DSMCM                             mcmDescription,
        LOWER(CONVERT(VARCHAR(36), I.UUIDINSTALL)) uuidInstall,
        I.DSINSTALL                         condoDescription,
        MIN(ISNULL(GU.STUSUARIO, 0))        state,
        MAX(ISNULL(GU.FLUSERADM, 0))        admin,
        CAST(U.IDUSUARIO AS BIGINT) * 100000000 + M.IDMCM rowKey
    FROM MLGRUPOUSUARIO_MLUSUARIO GU WITH(NOLOCK)
        JOIN MLUSUARIO U WITH(NOLOCK) ON ( U.IDUSUARIO = GU.IDUSUARIO )
        JOIN MLGRUPOUSUARIO G WITH(NOLOCK) ON ( G.IDGRUPOUSUARIO = GU.IDGRUPOUSUARIO )
        JOIN MLUNIDADELOGICA UL WITH(NOLOCK) ON ( UL.IDUNIDADELOGICA = G.IDUNIDADELOGICA )
        JOIN MLMODULE MD WITH(NOLOCK) ON ( MD.IDMODULE = UL.IDMODULE )
        JOIN MLMCM M WITH(NOLOCK) ON ( M.IDMCM = MD.IDMCM )
        JOIN MLINSTALL I WITH(NOLOCK) ON ( I.IDINSTALL = M.IDINSTALL )
    WHERE ISNULL(GU.STUSUARIO, 0) <> 2
    GROUP BY U.IDUSUARIO, U.UUIDUSUARIO, U.NMUSUARIO, U.TELEFONE, U.CPF, U.EMAIL, U.TOKEN,
        U.DTUPDATE, M.IDMCM, M.UUIDMCM, M.SNMCM, M.DSMCM, I.UUIDINSTALL, I.DSINSTALL
) ${USER_LINK_ALIAS}`;

export const USER_LINK_STATE_LABELS: Record<string, string> = {
    '0': 'Ativo',
    '3': 'Bloqueado',
    '4': 'Aguardando aprovação',
};

/**
 * A unidade do morador naquele modulocker — torre, apartamento —, um
 * complemento por linha no endereço dele.
 */
export const USER_LINK_UNIT = `(
    SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')
           WITHIN GROUP (ORDER BY C.ORDEM)
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = ${USER_LINK_ALIAS}.idUsuario AND UE.IDMCM = ${USER_LINK_ALIAS}.idMcm
)`;

export const CONDO_ADMIN_USER_DEFAULT_ORDER = { attribute: 'name', direction: 'asc' } as const;

export const CONDO_ADMIN_USER_TIEBREAK = `${USER_LINK_ALIAS}.rowKey ASC`;

export const condoAdminUserCatalog = new LegacyFilterCatalog([
    {
        as: 'condoId', label: 'Condomínio', type: 'keyword', operators: ['eq', 'in'],
        column: `${USER_LINK_ALIAS}.uuidInstall`, param: (placeholder) => `LOWER(${placeholder})`,
    },
    {
        as: 'modulockerId', label: 'Modulocker', type: 'keyword', operators: ['eq', 'in'],
        column: `${USER_LINK_ALIAS}.uuidMcm`, param: (placeholder) => `LOWER(${placeholder})`,
    },
    {
        as: 'mlSN', label: 'Número de série', type: 'keyword', operators: ['eq', 'in'],
        column: `${USER_LINK_ALIAS}.snMcm`,
    },
    {
        as: 'state', label: 'Estado', type: 'enum', operators: ['eq', 'in'],
        column: `${USER_LINK_ALIAS}.state`, enumValues: USER_LINK_STATES,
        humanize: USER_LINK_STATE_LABELS, orderable: true,
    },
    {
        as: 'admin', label: 'Administrador', type: 'boolean', operators: ['eq'],
        column: `${USER_LINK_ALIAS}.admin`,
    },
    {
        as: 'activated', label: 'App ativado', type: 'boolean', operators: ['eq'],
        column: `${USER_LINK_ALIAS}.activated`,
    },
    {
        as: 'name', label: 'Nome', type: 'text', operators: ['like'],
        column: `${USER_LINK_ALIAS}.name`, orderable: true,
    },
    {
        as: 'phone', label: 'Telefone', type: 'keyword', operators: ['eq', 'in'],
        column: `${USER_LINK_ALIAS}.phone`,
    },
    {
        as: 'unit', label: 'Unidade', type: 'text', operators: ['like'],
        column: USER_LINK_UNIT, contains: true,
    },
    {
        as: 'updatedAt', label: 'Alterado em', type: 'date', operators: ['gte', 'lte', 'between'],
        column: `${USER_LINK_ALIAS}.updatedAt`, orderable: true,
    },
], { defaultLimit: 20, maxLimit: 200 });
