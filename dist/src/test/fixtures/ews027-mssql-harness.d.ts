import { DataSource } from 'typeorm';
import { StartedMSSQLServerContainer } from '@testcontainers/mssqlserver';
import { TestingModule } from '@nestjs/testing';
import { BusLegacyImportController } from 'src/common/mb-controllers/legacy-import/legacy-import.controller';
import { LegacyImportReaderService } from 'src/common/services/legacy-import/legacy-import-reader.service';
export declare const LEGACY_TEST_DATABASE = "modulocker_condominios";
export declare function loadDelphiEntities(): Function[];
export interface LegacyMssqlFixture {
    container: StartedMSSQLServerContainer;
    dataSource: DataSource;
    entities: Function[];
    stop: () => Promise<void>;
}
export declare function startLegacyMssql(): Promise<LegacyMssqlFixture>;
export declare function seed(dataSource: DataSource, populate: (insert: SeedInsert) => Promise<void>): Promise<void>;
export type SeedInsert = (table: string, values: Record<string, unknown>) => Promise<void>;
export interface Ews027Harness {
    container: StartedMSSQLServerContainer;
    dataSource: DataSource;
    moduleRef: TestingModule;
    reader: LegacyImportReaderService;
    controller: BusLegacyImportController;
    stop: () => Promise<void>;
}
export declare function bootstrapEws027Harness(): Promise<Ews027Harness>;
