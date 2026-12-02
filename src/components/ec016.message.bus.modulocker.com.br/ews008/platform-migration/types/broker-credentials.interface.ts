/**
 * Leitura de credenciais de broker / existencia de device: ews023 -> ews008 (M04 -> M17).
 * Device inexistente no ews008 = erro permanente do item de migracao (fail-fast da
 * pre-condicao dura: o device precisa existir no ews008 antes de migrar).
 */
export interface BrokerCredentialsGetRequestInterface {
    serialNumber: string;
}

export interface BrokerCredentialsGetResponseInterface {
    exists: boolean;
    /** BROKER_USER do device (= serialNumber no provisionamento do ews008) */
    brokerUser?: string;
    /** BROKER_PASSWORD do device (device.rabbitPwd) */
    brokerPassword?: string;
    /**
     * Host do broker EMQX. Vem do template `PUBLIC_EMQX_BROKER_HOST` do ews008
     * (`dev-broker-mqtt.modulocker.app.br` / `broker-mqtt.modulocker.app.br`).
     *
     * O nome da chave difere do lado do device DE PROPOSITO: no local-settings do
     * evo isto e' `BROKER_URL` (P004). Quem escreve o `.conf` na migracao traduz —
     * mandar `PUBLIC_EMQX_BROKER_HOST` para o device deixaria o campo vazio e o
     * MQTT nunca conectaria.
     */
    brokerUrl?: string;
    /**
     * Porta do broker EMQX (template `BROKER_PORT` do ews008 = 8883, TLS).
     *
     * TEM de viajar sempre e ser escrita explicitamente: o default do local-settings
     * do evo e' 1883 (sem TLS), entao um device que nao receba este valor tenta a
     * porta errada e falha em silencio.
     */
    brokerPort?: number;
}
