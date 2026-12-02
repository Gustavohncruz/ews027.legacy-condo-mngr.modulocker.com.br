import { DataSource } from 'typeorm';
import { EntityLifeState, IBaseEntity } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";
export declare enum SystemBaseSerializeTypes {
    FULL = 0,
    CUSTOM = 1
}
export declare abstract class SystemBaseEntity implements IBaseEntity {
    constructor();
    private static dataSource;
    getClass(): string;
    protected removeAccent(str: string): string;
    id: string;
    idx: number;
    createdAt: Date;
    updatedAt: Date;
    state: EntityLifeState;
    serialize(type?: SystemBaseSerializeTypes): any;
    toJson(): {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        state: string;
    };
    deleteOldEntries(): Promise<void>;
    private getOldLogs;
    static setDataSource(dataSource: DataSource): void;
}
