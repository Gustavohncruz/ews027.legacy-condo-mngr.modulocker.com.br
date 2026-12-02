/** Tipo do campo, para a tela montar o editor certo. */
export type ServiceSettingsFieldType = 'string' | 'number' | 'boolean' | 'enum' | 'json' | 'url';

export interface ServiceSettingsFieldInterface {
    key:          string;
    label:        string;
    description?: string;
    type:         ServiceSettingsFieldType;
    /** Valor sai mascarado na leitura e só é trocado quando vier um valor novo. */
    secret?:      boolean;
    required?:    boolean;
    enumValues?:  string[];
}

/** Quem pediu a alteração, para a trilha de auditoria do serviço alvo. */
export interface ServiceSettingsActorInterface {
    userId:     string;
    userName:   string;
    userEmail?: string;
    userRole?:  string;
}

export interface ServiceSettingsSectionSnapshotInterface {
    key:      string;
    label:    string;
    revision: number;
    fields:   ServiceSettingsFieldInterface[];
    values:   Record<string, any>;
}

export interface ServiceSettingsSnapshotInterface {
    serviceName: string;
    sections:    ServiceSettingsSectionSnapshotInterface[];
}

export interface ServiceSettingsPutRequestInterface {
    section: string;
    /** Só as chaves alteradas; as ausentes mantêm o valor atual. */
    values:  Record<string, any>;
    actor:   ServiceSettingsActorInterface;
}

export interface ServiceSettingsPutResultInterface {
    section:      string;
    revision:     number;
    changedPaths: string[];
}
