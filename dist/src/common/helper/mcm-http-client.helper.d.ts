import { HttpService } from '@nestjs/axios';
export interface McmTargetConfig {
    ip: string;
    idMcm: number;
    isBroker: number;
    snMcm: string;
    routeType: 'command' | 'action';
}
export declare class McmHttpClientHelper {
    private readonly httpService;
    constructor(httpService: HttpService);
    buildRequestParams(config: McmTargetConfig): {
        url: string;
        headers: {
            [x: string]: string;
            'Content-Type': string;
        };
    };
    post(config: McmTargetConfig, payload: any, timeout?: number): Promise<import("axios").AxiosResponse<any, any>>;
}
