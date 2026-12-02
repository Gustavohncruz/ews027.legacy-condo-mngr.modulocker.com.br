import { IAuthUser } from "src/components/ec011.services-auth.modulocker.com.br/interfaces/IAuthUser.interface";
import { CondoAdminModulockerUsersSendService } from "src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service";
import { CondoAdminBusinessModelService } from "src/common/services/delphi/condo-admin/condo-admin-business-model.service";
import { CondoAdminBusinessModelCreateDto, CondoAdminBusinessModelUpdateDto } from "./types/condo-admin-business-model.dto";
export declare class CondoAdminModulockerController {
    private readonly usersSend;
    private readonly businessModel;
    constructor(usersSend: CondoAdminModulockerUsersSendService, businessModel: CondoAdminBusinessModelService);
    private scopeOf;
    handleUsersSendStatus(user: IAuthUser, id: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service").CondoAdminModulockerUsersSendView>;
    handleUsersSend(user: IAuthUser, id: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-modulocker-users-send.service").CondoAdminModulockerUsersSendView>;
    handleBusinessModel(user: IAuthUser, id: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-business-model.service").CondoAdminBusinessModelView>;
    handleBusinessModelCreate(user: IAuthUser, id: string, body: CondoAdminBusinessModelCreateDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-business-model.service").CondoAdminBusinessModelView>;
    handleBusinessModelSend(user: IAuthUser, id: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-business-model.service").CondoAdminBusinessModelView>;
    handleBusinessModelUpdate(user: IAuthUser, id: string, key: string, body: CondoAdminBusinessModelUpdateDto): Promise<import("src/common/services/delphi/condo-admin/condo-admin-business-model.service").CondoAdminBusinessModelView>;
    handleBusinessModelRemove(user: IAuthUser, id: string, key: string): Promise<import("src/common/services/delphi/condo-admin/condo-admin-business-model.service").CondoAdminBusinessModelView>;
    private guard;
}
