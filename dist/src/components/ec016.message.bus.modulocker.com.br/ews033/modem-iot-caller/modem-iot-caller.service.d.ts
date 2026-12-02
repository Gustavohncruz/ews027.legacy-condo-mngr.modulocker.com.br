import { ClientProxy } from "@nestjs/microservices";
import { ModemProcedureRequestInterface, ModemRpcForwardRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-procedure.interface";
import { ModemDiagnosticsReadResponse, ModemPdpRecreateResponse, ModemRebootResponse, ModemRpcForwardResponse, ModemStatusReadResponse, ModemOtaUpdateResponse, ModemSettingsRefetchResponse, ModemIdentifyResponse, ModemResetPulseResponse } from "./types/modem-procedure-response.interface";
import { ModemOtaUpdateRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-ota-update.interface";
import { ModemResetPulseRequestInterface } from "src/components/ec010.types.modulocker.com.br/modem/modem-reset-pulse.interface";
export declare class BusModemIotCallerService {
    private readonly client;
    private readonly logger;
    private static readonly TIMEOUT_DEFAULT;
    private static readonly TIMEOUT_REBOOT;
    constructor(client: ClientProxy);
    forwardRpc(data: ModemRpcForwardRequestInterface): Promise<ModemRpcForwardResponse>;
    readStatus(data: ModemProcedureRequestInterface): Promise<ModemStatusReadResponse>;
    readDiagnostics(data: ModemProcedureRequestInterface): Promise<ModemDiagnosticsReadResponse>;
    recreatePdp(data: ModemProcedureRequestInterface): Promise<ModemPdpRecreateResponse>;
    otaUpdate(data: ModemOtaUpdateRequestInterface): Promise<ModemOtaUpdateResponse>;
    settingsRefetch(data: ModemProcedureRequestInterface): Promise<ModemSettingsRefetchResponse>;
    identify(data: ModemProcedureRequestInterface): Promise<ModemIdentifyResponse>;
    resetPulse(data: ModemResetPulseRequestInterface): Promise<ModemResetPulseResponse>;
    reboot(data: ModemProcedureRequestInterface): Promise<ModemRebootResponse>;
    private call;
}
