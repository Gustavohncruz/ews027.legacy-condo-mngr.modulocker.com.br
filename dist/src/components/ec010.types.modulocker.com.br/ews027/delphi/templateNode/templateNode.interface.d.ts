export interface TemplateNodeInterface {
    tag: number;
    size: string;
    isThermal?: boolean;
    isHandi?: boolean;
    isRegularReservable?: boolean;
    slot: number;
    graphSlot: number;
    isTamper?: boolean;
    isReserved?: boolean;
}
