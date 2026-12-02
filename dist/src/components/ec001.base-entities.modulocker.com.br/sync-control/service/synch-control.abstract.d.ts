import { SynchControlCommander } from "./synch-control-commander.abstract";
import Redis from "ioredis";
export declare abstract class SynchControlService {
    private readonly redisClient;
    private readonly commander;
    private static mutex;
    private static semaphoreTimeout;
    private static pageSize;
    private static tick;
    constructor(redisClient: Redis, commander: SynchControlCommander, tick?: number);
    private notify;
    private process;
    handleTick(): Promise<void>;
}
