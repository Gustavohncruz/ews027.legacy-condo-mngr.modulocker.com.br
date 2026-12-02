import { TemplateMsgArgsInterface } from "./template-msg-args.interface";
import { WhatsAppMessageTypes } from "./wpp-message.interface";

export class MessageRequestInterface {
    to: string;
    type: WhatsAppMessageTypes;
    text?: string;
    image?: string;
    qrcode?: string;
    ownerId: string;
    messageTemplate: string;
    imageName?: string;
    transactionId?: string;
    args: TemplateMsgArgsInterface[]
}