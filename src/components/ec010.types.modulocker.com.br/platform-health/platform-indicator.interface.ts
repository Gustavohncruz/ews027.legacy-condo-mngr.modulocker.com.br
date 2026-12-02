import { PlatformHealthArea, PlatformIndicatorSeverity } from "./platform-health.enum";

/** Valor que a tela pede antes de executar a ação, escolhido entre `options[key]` do item. */
export interface PlatformActionParamInterface {
    key:   string;
    label: string;
}

export interface PlatformActionOptionInterface {
    value: string;
    label: string;
}

/**
 * Ação de reparo oferecida por um indicador.
 *
 * Ação indisponível continua na lista com `available: false` e o motivo —
 * quem opera precisa saber que o reparo existe e por que não pode usá-lo agora.
 */
export interface PlatformIndicatorActionInterface {
    key:         string;
    label:       string;
    description: string;
    /** Aceita agir sobre vários itens em uma chamada. */
    batch:       boolean;
    /** Altera estado de negócio — a tela confirma antes de executar. */
    destructive: boolean;
    available:   boolean;
    unavailableReason?: string;
    /** Ação que age sobre um item por vez com valores escolhidos na tela. */
    params?:     PlatformActionParamInterface[];
}

/** Um item problemático, com o que a operação precisa para decidir e agir. */
export interface PlatformIndicatorItemInterface {
    /** Identificador aceito pelas ações deste indicador. */
    id:          string;
    /** Texto em destaque na linha (código da encomenda, serial, telefone). */
    label:       string;
    description: string | null;
    /** Quando o item entrou no estado problemático. */
    since:       string | null;
    ageSeconds:  number | null;
    severity:    PlatformIndicatorSeverity;
    details:     { label: string; value: string }[];
    /** Chaves das ações aplicáveis a este item. */
    actions:     string[];
    /** Identificadores para a tela abrir o detalhe do item. */
    refs?:       Record<string, string>;
    /** Escolhas de cada parâmetro de ação, por `PlatformActionParamInterface.key`. */
    options?:    Record<string, PlatformActionOptionInterface[]>;
}

export interface PlatformIndicatorInterface {
    key:         string;
    title:       string;
    description: string;
    area:        PlatformHealthArea;
    severity:    PlatformIndicatorSeverity;
    /** `null` quando a origem não respondeu. Origem muda: nunca zero por falha. */
    total:       number | null;
    unavailable: boolean;
    unavailableReason?: string;
    actions:     PlatformIndicatorActionInterface[];
    items:       PlatformIndicatorItemInterface[];
    /** Quantos itens couberam em `items`; `total` pode ser maior. */
    itemsLimit:  number;
}

/** Resposta do probe de um serviço. */
export interface PlatformHealthProbeInterface {
    service:    string;
    computedAt: string;
    indicators: PlatformIndicatorInterface[];
}

/** Pedido de probe: o serviço decide o custo pelo limite de itens. */
export interface PlatformHealthProbeRequestInterface {
    itemsLimit?: number;
    /** Restringe a um indicador; ausente traz todos. */
    indicator?:  string;
    /** Restringe os itens e o total a um equipamento; ausente traz o parque todo. */
    serialNumber?: string;
}
