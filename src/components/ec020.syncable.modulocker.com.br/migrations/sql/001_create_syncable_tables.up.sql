-- ec020 syncable :: cria tbl_900_syncable_entities + tbl_901_syncable_attempt_errors + enums + índices
-- Idempotente: pode ser rodado em bases que já tenham parte do schema.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- enum compartilhado de estado de sincronização (enumName explícito na entidade)
DO $$ BEGIN
    CREATE TYPE "syncable_state_enum" AS ENUM (
        'NotSynched',
        'RunningSynch',
        'ScheduledToRetry',
        'Synched',
        'Exhausted'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- enum de state herdado do SystemBaseEntityFull (EntityLifeState 0..3)
-- por padrão o TypeORM cria um tipo por tabela; mantemos essa convenção.
DO $$ BEGIN
    CREATE TYPE "tbl_900_syncable_entities_state_enum" AS ENUM ('0', '1', '2', '3');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE "tbl_901_syncable_attempt_errors_state_enum" AS ENUM ('0', '1', '2', '3');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------
-- tbl_900_syncable_entities
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "tbl_900_syncable_entities" (
    "id"               uuid        NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
    "idx"              bigserial   NOT NULL,
    "createdAt"        timestamptz NOT NULL DEFAULT now(),
    "updatedAt"        timestamptz NOT NULL DEFAULT now(),
    "state"            "tbl_900_syncable_entities_state_enum" NOT NULL DEFAULT '0',
    "searchTsv"        tsvector,
    "synchState"       "syncable_state_enum" NOT NULL DEFAULT 'NotSynched',
    "attempts"         smallint    NOT NULL DEFAULT 0,
    "nextSynchAttemp"  timestamptz NOT NULL DEFAULT now(),
    "entityId"         uuid        NOT NULL,
    "service"          varchar     NOT NULL,
    CONSTRAINT "PK_tbl_900_syncable_entities" PRIMARY KEY ("idx")
);

CREATE UNIQUE INDEX IF NOT EXISTS "UQ_tbl_900_syncable_entityId_service"
    ON "tbl_900_syncable_entities" ("entityId", "service");

CREATE INDEX IF NOT EXISTS "IDX_tbl_900_syncable_dispatch"
    ON "tbl_900_syncable_entities" ("synchState", "attempts", "nextSynchAttemp");

CREATE INDEX IF NOT EXISTS "IDX_tbl_900_syncable_id"
    ON "tbl_900_syncable_entities" ("id");

CREATE UNIQUE INDEX IF NOT EXISTS "unique_entity_service_active"
    ON "tbl_900_syncable_entities" ("entityId", "service")
    WHERE "synchState" NOT IN ('Synched', 'Exhausted') AND attempts < 100;

-- ---------------------------------------------------------------
-- tbl_901_syncable_attempt_errors
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "tbl_901_syncable_attempt_errors" (
    "id"              uuid        NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
    "idx"             bigserial   NOT NULL,
    "createdAt"       timestamptz NOT NULL DEFAULT now(),
    "updatedAt"       timestamptz NOT NULL DEFAULT now(),
    "state"           "tbl_901_syncable_attempt_errors_state_enum" NOT NULL DEFAULT '0',
    "searchTsv"       tsvector,
    "syncableId"      uuid        NOT NULL,
    "attempt"         smallint    NOT NULL,
    "service"         varchar     NOT NULL,
    "entityId"        uuid        NOT NULL,
    "errorMessage"    text,
    "entitySnapshot"  jsonb,
    "executedAt"      timestamptz NOT NULL DEFAULT now(),
    "durationMs"      int,
    CONSTRAINT "PK_tbl_901_syncable_attempt_errors" PRIMARY KEY ("idx"),
    CONSTRAINT "FK_tbl_901_syncable_attempt_errors_syncableId"
        FOREIGN KEY ("syncableId")
        REFERENCES "tbl_900_syncable_entities" ("id")
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "IDX_tbl_901_syncable_attempt_errors_syncableId"
    ON "tbl_901_syncable_attempt_errors" ("syncableId");

CREATE INDEX IF NOT EXISTS "IDX_tbl_901_syncable_attempt_errors_service_entity"
    ON "tbl_901_syncable_attempt_errors" ("service", "entityId");

CREATE INDEX IF NOT EXISTS "IDX_tbl_901_syncable_attempt_errors_id"
    ON "tbl_901_syncable_attempt_errors" ("id");
