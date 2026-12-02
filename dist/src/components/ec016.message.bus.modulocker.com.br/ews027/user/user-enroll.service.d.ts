import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../../message-bus-response.interface";
import { EnrollFindByPhoneReq, EnrollFindByPhoneResult, EnrollKindsReq, EnrollKindsResult, EnrollReq } from "./user-enroll.interface";
export declare class BusDelphiUserEnrollService {
    private readonly client;
    constructor(client: ClientProxy);
    enroll(data: EnrollReq): Promise<MessageBusResponse>;
    enrollUpdate(data: EnrollReq): Promise<MessageBusResponse>;
    findEnrollByPhone(data: EnrollFindByPhoneReq): Promise<EnrollFindByPhoneResult>;
    getEnrollKinds(data: EnrollKindsReq): Promise<EnrollKindsResult>;
    private request;
}
