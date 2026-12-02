
/**
 * Identidade de um equipamento, como o ews008 a conhece.
 *
 * É o contrato que responde "quem é este aparelho e ele pode agir", e não a
 * resposta de um caso de uso específico: identidade, estado de vida, ativação
 * e o grupo a que pertence. Credencial nunca volta aqui — nem `apiToken`, nem
 * senha de broker.
 */
export interface DeviceIdentityResponse {
    id: string;
    serialNumber: string;
    description: string | null;

    /** EntityLifeState: permite recusar equipamento removido ou inativo */
    state: number;

    activated: boolean;

    /** grupo/condomínio do equipamento, quando houver */
    mlGroupId: string | null;
}
