import { PlatformHealthArea, PlatformIndicatorSeverity } from "./platform-health.enum";
export interface PlatformActionParamInterface {
    key: string;
    label: string;
}
export interface PlatformActionOptionInterface {
    value: string;
    label: string;
}
export interface PlatformIndicatorActionInterface {
    key: string;
    label: string;
    description: string;
    batch: boolean;
    destructive: boolean;
    available: boolean;
    unavailableReason?: string;
    params?: PlatformActionParamInterface[];
}
export interface PlatformIndicatorItemInterface {
    id: string;
    label: string;
    description: string | null;
    since: string | null;
    ageSeconds: number | null;
    severity: PlatformIndicatorSeverity;
    details: {
        label: string;
        value: string;
    }[];
    actions: string[];
    refs?: Record<string, string>;
    options?: Record<string, PlatformActionOptionInterface[]>;
}
export interface PlatformIndicatorInterface {
    key: string;
    title: string;
    description: string;
    area: PlatformHealthArea;
    severity: PlatformIndicatorSeverity;
    total: number | null;
    unavailable: boolean;
    unavailableReason?: string;
    actions: PlatformIndicatorActionInterface[];
    items: PlatformIndicatorItemInterface[];
    itemsLimit: number;
}
export interface PlatformHealthProbeInterface {
    service: string;
    computedAt: string;
    indicators: PlatformIndicatorInterface[];
}
export interface PlatformHealthProbeRequestInterface {
    itemsLimit?: number;
    indicator?: string;
    serialNumber?: string;
}
