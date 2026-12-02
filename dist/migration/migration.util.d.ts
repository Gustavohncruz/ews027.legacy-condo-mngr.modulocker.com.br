import { QueryRunner, Table } from "typeorm";
export declare const createFK: (queryRunner: QueryRunner, referenced: Table, table: Table, columnName: string) => Promise<void>;
export declare const removeFk: (queryRunner: QueryRunner, table: Table, referenced: Table) => Promise<void>;
export declare const dropAndCascade: (queryRunner: QueryRunner, tableName: string) => Promise<void>;
export declare const cleanupTableAndTypes: (queryRunner: QueryRunner, tableName: string) => Promise<void>;
export declare const setOwner: (queryRunner: QueryRunner, owner: string, tablesName: string[]) => Promise<void>;
