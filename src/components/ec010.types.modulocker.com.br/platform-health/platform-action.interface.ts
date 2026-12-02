/** Execução de uma ação de reparo, em um item ou em lote. */
export interface PlatformActionRequestInterface {
    indicator: string;
    action:    string;
    /** Ids dos itens; um item só é uma lista de um. */
    ids:       string[];
    /** Usuário que pediu a ação, para a trilha de auditoria do serviço alvo. */
    requestedBy?: string;
    requestedByName?:  string;
    requestedByEmail?: string;
    /** Valores pedidos por `PlatformIndicatorActionInterface.params`. */
    params?: Record<string, unknown>;
}

export interface PlatformActionItemResultInterface {
    id:      string;
    success: boolean;
    message: string | null;
}

export interface PlatformActionResultInterface {
    indicator: string;
    action:    string;
    requested: number;
    succeeded: number;
    failed:    number;
    results:   PlatformActionItemResultInterface[];
}
