import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, catchError } from 'rxjs';
import { AxiosError } from 'axios';

export interface McmTargetConfig {
    ip: string;
    idMcm: number;
    isBroker: number;
    snMcm: string;
    routeType: 'command' | 'action';
}

@Injectable()
export class McmHttpClientHelper {
    constructor(private readonly httpService: HttpService) { }

    buildRequestParams(config: McmTargetConfig) {
        let porta = 8080;
        let url = `http://${config.ip}:${porta}/${config.routeType}/v1/${config.idMcm}`;
        let headerKey = 'token';
        let headerValue = config.routeType === 'command'
            ? (process.env.BROKER_HEADER || '0123456789ABCDEF')
            : '0123456789ABCDEF';

        if (config.isBroker === 1) {
            const brokerIp = process.env.BROKER_IP_MODULOCKER || config.ip;
            porta = parseInt(process.env.BROKER_PORT_MODULOCKER || '443', 10);
            const cleanIp = brokerIp.endsWith('/') ? brokerIp.slice(0, -1) : brokerIp;
            const baseUrl = cleanIp.startsWith('http') ? cleanIp : `http://${cleanIp}`;
            const brokerPath = process.env.BROKER_URL_MODULOCKER || '/';

            url = `${baseUrl}:${porta}${brokerPath}${config.routeType}`;
            headerKey = 'serial';
            headerValue = config.snMcm;
        }

        return { url, headers: { 'Content-Type': 'application/json', [headerKey]: headerValue } };
    }

    async post(config: McmTargetConfig, payload: any, timeout = 30000) {
        const { url, headers } = this.buildRequestParams(config);
        return firstValueFrom(
            this.httpService.post(url, payload, { headers, timeout }).pipe(
                catchError((error: AxiosError) => {
                    throw error;
                }),
            ),
        );
    }
}