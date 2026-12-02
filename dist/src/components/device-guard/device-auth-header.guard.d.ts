import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class DeviceGuard implements CanActivate {
    constructor();
    canActivate(context: ExecutionContext): Promise<boolean>;
}
