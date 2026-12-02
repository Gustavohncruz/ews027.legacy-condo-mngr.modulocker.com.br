"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.condoAdminUserCatalog = exports.CONDO_ADMIN_USER_TIEBREAK = exports.CONDO_ADMIN_USER_DEFAULT_ORDER = exports.USER_LINK_UNIT = exports.USER_LINK_STATE_LABELS = exports.USER_LINK_SOURCE = exports.USER_LINK_STATES = exports.USER_LINK_ALIAS = void 0;
const legacy_filter_1 = require("../legacy-filter/legacy-filter");
exports.USER_LINK_ALIAS = 'L';
exports.USER_LINK_STATES = [0, 3, 4];
exports.USER_LINK_SOURCE = `(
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
) ${exports.USER_LINK_ALIAS}`;
exports.USER_LINK_STATE_LABELS = {
    '0': 'Ativo',
    '3': 'Bloqueado',
    '4': 'Aguardando aprovação',
};
exports.USER_LINK_UNIT = `(
    SELECT STRING_AGG(CONVERT(VARCHAR(MAX), UPPER(TC.DSCOMPLEMENTO) + ' ' + UPPER(C.VLCOMPLEMENTO)), ' ')
           WITHIN GROUP (ORDER BY C.ORDEM)
    FROM MLUSUARIO_MLENDERECO UE WITH(NOLOCK)
        JOIN MLCOMPLEMENTO C WITH(NOLOCK) ON ( C.IDENDERECO = UE.IDENDERECO )
        JOIN MLTIPOCOMPLEMENTO TC WITH(NOLOCK) ON ( TC.IDTIPOCOMPLEMENTO = C.IDTIPOCOMPLEMENTO )
    WHERE UE.IDUSUARIO = ${exports.USER_LINK_ALIAS}.idUsuario AND UE.IDMCM = ${exports.USER_LINK_ALIAS}.idMcm
)`;
exports.CONDO_ADMIN_USER_DEFAULT_ORDER = { attribute: 'name', direction: 'asc' };
exports.CONDO_ADMIN_USER_TIEBREAK = `${exports.USER_LINK_ALIAS}.rowKey ASC`;
exports.condoAdminUserCatalog = new legacy_filter_1.LegacyFilterCatalog([
    {
        as: 'condoId', label: 'Condomínio', type: 'keyword', operators: ['eq', 'in'],
        column: `${exports.USER_LINK_ALIAS}.uuidInstall`, param: (placeholder) => `LOWER(${placeholder})`,
    },
    {
        as: 'modulockerId', label: 'Modulocker', type: 'keyword', operators: ['eq', 'in'],
        column: `${exports.USER_LINK_ALIAS}.uuidMcm`, param: (placeholder) => `LOWER(${placeholder})`,
    },
    {
        as: 'mlSN', label: 'Número de série', type: 'keyword', operators: ['eq', 'in'],
        column: `${exports.USER_LINK_ALIAS}.snMcm`,
    },
    {
        as: 'state', label: 'Estado', type: 'enum', operators: ['eq', 'in'],
        column: `${exports.USER_LINK_ALIAS}.state`, enumValues: exports.USER_LINK_STATES,
        humanize: exports.USER_LINK_STATE_LABELS, orderable: true,
    },
    {
        as: 'admin', label: 'Administrador', type: 'boolean', operators: ['eq'],
        column: `${exports.USER_LINK_ALIAS}.admin`,
    },
    {
        as: 'activated', label: 'App ativado', type: 'boolean', operators: ['eq'],
        column: `${exports.USER_LINK_ALIAS}.activated`,
    },
    {
        as: 'name', label: 'Nome', type: 'text', operators: ['like'],
        column: `${exports.USER_LINK_ALIAS}.name`, orderable: true,
    },
    {
        as: 'phone', label: 'Telefone', type: 'keyword', operators: ['eq', 'in'],
        column: `${exports.USER_LINK_ALIAS}.phone`,
    },
    {
        as: 'unit', label: 'Unidade', type: 'text', operators: ['like'],
        column: exports.USER_LINK_UNIT, contains: true,
    },
    {
        as: 'updatedAt', label: 'Alterado em', type: 'date', operators: ['gte', 'lte', 'between'],
        column: `${exports.USER_LINK_ALIAS}.updatedAt`, orderable: true,
    },
], { defaultLimit: 20, maxLimit: 200 });
//# sourceMappingURL=condo-admin-user.catalog.js.map