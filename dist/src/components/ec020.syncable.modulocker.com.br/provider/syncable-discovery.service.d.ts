import { OnModuleInit } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
export declare class SyncableDiscoveryService implements OnModuleInit {
    private readonly discoveryService;
    private readonly reflector;
    private readonly logger;
    constructor(discoveryService: DiscoveryService, reflector: Reflector);
    onModuleInit(): void;
    private discoverProviders;
}
