export class EndpointName  {
    static M2mKeepalive:string = 'm2m/keepalive'
    static condoInstall: string = 'condo-install'
    /** As encomendas dos condominios que ainda estao no Delphi. */
    static legacyDelivery: string = 'legacy-delivery'
    /** A abertura de box vazio para inspeção nos condominios que ainda estao no Delphi. */
    static legacyInspection: string = 'legacy-inspection'
    static legacyIntegrator: string = 'modulocker/legacy-integrator'
    /** Os moradores dos condominios que ainda estao no Delphi, para a gestao do condominio. */
    static condoAdminUsers: string = 'condo-admin/users'
    /** Os modulockers dos condominios que ainda estao no Delphi, para a gestao do condominio. */
    static condoAdminModulockers: string = 'condo-admin/modulockers'
    /** O cadastro dos condominios que ainda estao no Delphi, para a gestao do condominio. */
    static condoAdminCondos: string = 'condo-admin/condos'
    /** Os KPIs das encomendas dos condominios que ainda estao no Delphi. */
    static condoAdminKpis: string = 'condo-admin/kpis'
    /** A manutencao do cadastro legado que o MCMManut fazia, so para o backoffice. */
    static condoAdminRegistry: string = 'condo-admin/registry'
    /** Os complementos dos condominios que so existem no Delphi, para o cadastro de moradores. */
    static condoAdminLegacyCondos: string = 'condo-admin/legacy-condos'
    /** O cadastro de moradores nos condominios que so existem no Delphi. */
    static condoAdminLegacyUsers: string = 'condo-admin/legacy-users'
}
