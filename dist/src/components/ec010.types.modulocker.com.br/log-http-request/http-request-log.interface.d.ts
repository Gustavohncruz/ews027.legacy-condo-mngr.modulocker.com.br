export declare enum HttpMethodsLog {
    POST = 0,
    GET = 1,
    PUT = 2,
    DELETE = 3,
    PATCH = 4
}
export declare enum HttpMethodLabels {
    POST = "POST",
    GET = "GET",
    PUT = "PUT",
    DELETE = "DELETE",
    PATCH = "PATCH"
}
export interface IHttpRequestLog {
    timestamp: Date;
    url: string;
    method: HttpMethodsLog;
    reqHeaders: unknown;
    reqBody: unknown;
    resBody: unknown;
    resCode: number;
    interval: number;
    requestIP: string;
    reqSize?: number;
    queryString?: unknown;
    resHeaders?: unknown;
    resSize?: number;
    latencyKong?: number;
    latencyProxy?: number;
    serviceId?: string;
    serviceName?: string;
    routeId?: string;
    routePath?: string;
    consumerId?: string;
    consumerUsername?: string;
    upstreamUri?: string;
    startedAt?: string;
}
