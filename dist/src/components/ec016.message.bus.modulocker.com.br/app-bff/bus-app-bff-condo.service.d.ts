import { ClientProxy } from "@nestjs/microservices";
import { MessageBusResponse } from "../message-bus-response.interface";
import { AppBffRecipientSearchRequest, AppBffUserReadRequest, AppBffUserVersionSaveRequest, AppBffWppNotificationSaveRequest, AppBffUserBlockSaveRequest, AppBffManagerCheckRequest, AppBffPendingListRequest, AppBffPendingDecideRequest, AppBffAdminOpenBoxRequest, AppBffAgentByPhoneRequest, AppBffUserRemoveFromCondoRequest, AppBffManagerDevicesRequest } from "./types/app-bff-read.interface";
export declare class BusAppBffCondoService {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    readUser(request: AppBffUserReadRequest): Promise<MessageBusResponse>;
    searchRecipients(request: AppBffRecipientSearchRequest): Promise<MessageBusResponse>;
    saveUserVersion(request: AppBffUserVersionSaveRequest): Promise<MessageBusResponse>;
    saveWppNotification(request: AppBffWppNotificationSaveRequest): Promise<MessageBusResponse>;
    saveUserBlock(request: AppBffUserBlockSaveRequest): Promise<MessageBusResponse>;
    checkManager(request: AppBffManagerCheckRequest): Promise<MessageBusResponse>;
    listPending(request: AppBffPendingListRequest): Promise<MessageBusResponse>;
    agentByPhone(request: AppBffAgentByPhoneRequest): Promise<MessageBusResponse>;
    managerDevices(request: AppBffManagerDevicesRequest): Promise<MessageBusResponse>;
    adminOpenBoxTicket(request: AppBffAdminOpenBoxRequest): Promise<MessageBusResponse>;
    decidePending(request: AppBffPendingDecideRequest): Promise<MessageBusResponse>;
    removeUserFromCondo(request: AppBffUserRemoveFromCondoRequest): Promise<MessageBusResponse>;
    managerCredential(request: AppBffAdminOpenBoxRequest): Promise<MessageBusResponse>;
    private ask;
}
