export declare enum MessageArgsType {
    fields = "fields",
    button = "button"
}
export interface TemplateMsgArgsInterface {
    key: string;
    type: MessageArgsType;
    value: string;
}
