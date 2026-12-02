"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BigBang1775498410333 = void 0;
class BigBang1775498410333 {
    async up(queryRunner) {
        await queryRunner.query(`
            IF OBJECT_ID('tbl_900_syncable_entities', 'U') IS NOT NULL RETURN;

            CREATE TABLE tbl_900_syncable_entities (
                idx              BIGINT IDENTITY(1,1) NOT NULL,
                id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
                createdAt        DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                updatedAt        DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                state            VARCHAR(1) NOT NULL DEFAULT '0' CHECK (state IN ('0', '1', '2', '3')),
                searchTsv        NVARCHAR(MAX) NULL,
                synchState       VARCHAR(20) NOT NULL DEFAULT 'NotSynched' 
                                 CHECK (synchState IN ('NotSynched', 'RunningSynch', 'ScheduledToRetry', 'Synched', 'Exhausted')),
                attempts         SMALLINT NOT NULL DEFAULT 0,
                nextSynchAttemp  DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                entityId         UNIQUEIDENTIFIER NOT NULL,
                service          VARCHAR(255) NOT NULL,

                CONSTRAINT PK_tbl_900_syncable_entities PRIMARY KEY (idx),
                CONSTRAINT UQ_tbl_900_syncable_id UNIQUE (id)                
            );
        `);
        await queryRunner.query(`
        IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UQ_Filtered_Syncable_Pending' AND object_id = OBJECT_ID('tbl_900_syncable_entities')) RETURN;

        CREATE UNIQUE NONCLUSTERED INDEX UQ_Filtered_Syncable_Pending
                    ON tbl_900_syncable_entities (entityId, service)
                    WHERE synchState IN ('NotSynched', 'RunningSynch', 'ScheduledToRetry');
        `);
        await queryRunner.query(`
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IDX_tbl_900_syncable_dispatch' AND object_id = OBJECT_ID('tbl_900_syncable_entities')) RETURN;

            CREATE NONCLUSTERED INDEX IDX_tbl_900_syncable_dispatch
                ON tbl_900_syncable_entities (synchState, attempts, nextSynchAttemp);
        `);
        await queryRunner.query(`
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'unique_entity_service_active' AND object_id = OBJECT_ID('tbl_900_syncable_entities')) RETURN;

            CREATE UNIQUE NONCLUSTERED INDEX unique_entity_service_active
                ON tbl_900_syncable_entities (entityId, service)
                WHERE synchState <> 'Synched' AND synchState <> 'Exhausted' AND attempts < 100;
        `);
        await queryRunner.query(`
            IF OBJECT_ID('tbl_901_syncable_attempt_errors', 'U') IS NOT NULL RETURN;

            CREATE TABLE tbl_901_syncable_attempt_errors (
                idx              BIGINT IDENTITY(1,1) NOT NULL,
                id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
                createdAt        DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                updatedAt        DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                state            VARCHAR(1) NOT NULL DEFAULT '0' CHECK (state IN ('0', '1', '2', '3')),
                searchTsv        NVARCHAR(MAX) NULL,
                syncableId       UNIQUEIDENTIFIER NOT NULL,
                attempt          SMALLINT NOT NULL,
                service          VARCHAR(255) NOT NULL,
                entityId         UNIQUEIDENTIFIER NOT NULL,
                errorMessage     NVARCHAR(MAX) NULL,
                entitySnapshot   NVARCHAR(MAX) NULL,
                executedAt       DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                durationMs       INT NULL,

                CONSTRAINT PK_tbl_901_syncable_attempt_errors PRIMARY KEY (idx),
                CONSTRAINT UQ_tbl_901_syncable_id UNIQUE (id),
                CONSTRAINT FK_tbl_901_syncable_attempt_errors_syncableId
                    FOREIGN KEY (syncableId)
                    REFERENCES tbl_900_syncable_entities (id)
                    ON DELETE CASCADE
            );
        `);
        await queryRunner.query(`
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IDX_tbl_901_syncable_attempt_errors_syncableId' AND object_id = OBJECT_ID('tbl_901_syncable_attempt_errors')) RETURN;

            CREATE NONCLUSTERED INDEX IDX_tbl_901_syncable_attempt_errors_syncableId
                ON tbl_901_syncable_attempt_errors (syncableId);
        `);
        await queryRunner.query(`
            IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IDX_tbl_901_syncable_attempt_errors_service_entity' AND object_id = OBJECT_ID('tbl_901_syncable_attempt_errors')) RETURN;

            CREATE NONCLUSTERED INDEX IDX_tbl_901_syncable_attempt_errors_service_entity
                ON tbl_901_syncable_attempt_errors (service, entityId);
        `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE IF EXISTS tbl_901_syncable_attempt_errors;`);
        await queryRunner.query(`DROP TABLE IF EXISTS tbl_900_syncable_entities;`);
    }
}
exports.BigBang1775498410333 = BigBang1775498410333;
//# sourceMappingURL=1775498410333-big-bang.js.map