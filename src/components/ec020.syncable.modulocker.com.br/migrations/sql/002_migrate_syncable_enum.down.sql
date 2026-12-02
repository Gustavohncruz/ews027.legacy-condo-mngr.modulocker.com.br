-- ec020 syncable :: reverte synchState de syncable_state_enum para enum numerico

-- Dropar indice parcial que referencia o enum novo
DROP INDEX IF EXISTS "unique_entity_service_active";

-- Recriar o enum antigo
DO $$ BEGIN
    CREATE TYPE "SyncableState" AS ENUM ('0', '1', '2', '3');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Remover o default antes de alterar o tipo
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" DROP DEFAULT;

-- Reverter a coluna synchState
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" TYPE "SyncableState"
    USING (
        CASE "synchState"::text
            WHEN 'NotSynched' THEN '0'
            WHEN 'RunningSynch' THEN '1'
            WHEN 'ScheduledToRetry' THEN '2'
            WHEN 'Synched' THEN '3'
            WHEN 'Exhausted' THEN '0'
        END
    )::"SyncableState";

-- Reverter o default
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" SET DEFAULT '0';

-- Recriar o indice parcial com o enum antigo
CREATE UNIQUE INDEX "unique_entity_service_active"
    ON "tbl_900_syncable_entities" ("entityId", "service")
    WHERE "synchState" != '3' AND attempts < 100;

-- Remover o enum novo
DROP TYPE IF EXISTS "syncable_state_enum";
