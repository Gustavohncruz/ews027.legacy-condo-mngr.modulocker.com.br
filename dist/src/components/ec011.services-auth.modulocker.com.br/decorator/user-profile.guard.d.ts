import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export declare class UserProfileGuard implements CanActivate {
    private reflector;
    constructor(reflector: Reflector);
    private getAccountTypeName;
    canActivate(context: ExecutionContext): boolean;
}
