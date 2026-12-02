-- ec020 syncable :: migra synchState de enum numerico para syncable_state_enum com nomes string
-- Mapeamento: '0' -> NotSynched, '1' -> RunningSynch, '2' -> ScheduledToRetry, '3' -> Synched
-- Exhausted eh um valor novo, nao existia no enum anterior

-- Dropar indice parcial que referencia o enum antigo
DROP INDEX IF EXISTS "unique_entity_service_active";

-- Renomear o enum antigo para liberar o uso da coluna
ALTER TYPE "SyncableState" RENAME TO "SyncableState_old";

-- Criar o novo enum
CREATE TYPE "syncable_state_enum" AS ENUM (
    'NotSynched',
    'RunningSynch',
    'ScheduledToRetry',
    'Synched',
    'Exhausted'
);

-- Remover o default antes de alterar o tipo
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" DROP DEFAULT;

-- Converter a coluna usando cast via text
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" TYPE "syncable_state_enum"
    USING (
        CASE "synchState"::text
            WHEN '0' THEN 'NotSynched'
            WHEN '1' THEN 'RunningSynch'
            WHEN '2' THEN 'ScheduledToRetry'
            WHEN '3' THEN 'Synched'
            ELSE 'NotSynched'
        END
    )::"syncable_state_enum";

-- Recriar o default com o novo valor
ALTER TABLE "tbl_900_syncable_entities"
    ALTER COLUMN "synchState" SET DEFAULT 'NotSynched';

-- Recriar o indice parcial com o novo enum
CREATE UNIQUE INDEX "unique_entity_service_active"
    ON "tbl_900_syncable_entities" ("entityId", "service")
    WHERE "synchState" NOT IN ('Synched', 'Exhausted') AND attempts < 100;

-- Remover o enum antigo renomeado
DROP TYPE IF EXISTS "SyncableState_old";
