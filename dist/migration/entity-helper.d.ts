import { QueryRunner } from "typeorm";
export declare const getEntityColumns: (queryRunner: QueryRunner, entity: any) => Promise<{
    tableName: string;
    entityName: any;
    columns: {
        propertyName: string;
        databaseName: string;
        type: import("typeorm").ColumnType;
        isNullable: boolean;
        isPrimary: boolean;
    }[];
}>;
