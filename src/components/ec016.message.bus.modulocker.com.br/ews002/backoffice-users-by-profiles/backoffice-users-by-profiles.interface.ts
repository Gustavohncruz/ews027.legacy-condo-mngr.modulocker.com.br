export interface BackofficeUsersByProfilesRequestInterface {
    /** Nomes gravados em `tbl_006_profiles.name`, comparados de forma exata. */
    profiles: string[];
}

export interface BackofficeUsersByProfilesResponsePayload {
    /** O `id` de cada usuario ativo com conta de backoffice ativa num dos perfis. */
    userIds: string[];
}
