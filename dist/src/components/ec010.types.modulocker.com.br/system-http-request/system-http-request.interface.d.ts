import { SystemBaseEntity } from "src/components/ec001.base-entities.modulocker.com.br/baseEntity/baseEntity.entity";
export declare enum SystemHttpLogMethods {
    get = 0,
    post = 1,
    put = 2,
    delete = 3,
    patch = 4
}
export declare enum SystemHttpLogMethodsNames {
    get = "get",
    post = "post",
    put = "put",
    delete = "delete",
    patch = "patch"
}
export interface systemHttpRequest extends SystemBaseEntity {
    url: string;
    headers: any[];
    payload: any;
    reply: any;
    resCode: number;
    method: SystemHttpLogMethods;
    client: string;
}
