import { TemplateNodeInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/templateNode/templateNode.interface";
export declare class TemplateNodeDTO implements TemplateNodeInterface {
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
