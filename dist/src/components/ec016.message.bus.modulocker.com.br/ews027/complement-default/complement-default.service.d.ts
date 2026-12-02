import { ClientProxy } from "@nestjs/microservices";
import { ComplementDefaultInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault-insert.interface";
import { MessageBusResponse } from "../../message-bus-response.interface";
export declare class BusComplementDefaultService {
    private readonly client;
    constructor(client: ClientProxy);
    upsertComplementDefault(data: ComplementDefaultInsertInterface): Promise<MessageBusResponse>;
}
