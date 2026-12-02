"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulockerSyncWatch1792700000000 = void 0;
class ModulockerSyncWatch1792700000000 {
    async up(queryRunner) {
        await queryRunner.query(`
            IF OBJECT_ID('tbl_903_modulocker_sync_watch', 'U') IS NOT NULL RETURN;

            CREATE TABLE tbl_903_modulocker_sync_watch (
                id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
                createdAt        DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
                finishedAt       DATETIMEOFFSET NULL,
                requesterUserId  VARCHAR(36) NOT NULL,
                scopeCondoIds    NVARCHAR(MAX) NULL,
                label            NVARCHAR(300) NOT NULL,
                dispatches       NVARCHAR(MAX) NOT NULL,
                outcome          VARCHAR(20) NULL
                                 CHECK (outcome IN ('confirmed', 'partial', 'failed', 'timeout', 'empty')),
                detail           NVARCHAR(MAX) NULL,

                CONSTRAINT PK_tbl_903_modulocker_sync_watch PRIMARY KEY (id)
            );
        `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE IF EXISTS tbl_903_modulocker_sync_watch;`);
    }
}
exports.ModulockerSyncWatch1792700000000 = ModulockerSyncWatch1792700000000;
//# sourceMappingURL=1792700000000-modulocker-sync-watch.js.map