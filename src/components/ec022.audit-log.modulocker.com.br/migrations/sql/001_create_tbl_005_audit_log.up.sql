-- ec022 audit-log :: cria tbl_005_audit_log + enums + índices
-- Idempotente: pode ser rodado em bases que já tenham a tabela parcial.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- enum de operação (CREATE/UPDATE/REMOVE)
DO $$ BEGIN
    CREATE TYPE "tbl_005_audit_log_operation_enum" AS ENUM ('CREATE', 'UPDATE', 'REMOVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- enum do state herdado do SystemBaseEntity (EntityLifeState 0..4)
DO $$ BEGIN
    CREATE TYPE "tbl_005_audit_log_state_enum" AS ENUM ('0', '1', '2', '3', '4');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "tbl_005_audit_log" (
    "id"           uuid         NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
    "idx"          bigserial    NOT NULL UNIQUE,
    "createdAt"    timestamptz  NOT NULL DEFAULT now(),
    "updatedAt"    timestamptz  NOT NULL DEFAULT now(),
    "state"        "tbl_005_audit_log_state_enum" NOT NULL DEFAULT '0',
    "operation"    "tbl_005_audit_log_operation_enum" NOT NULL,
    "serviceName"  varchar(64)  NOT NULL,
    "entity"       varchar(128) NOT NULL,
    "entityId"     varchar(64),
    "userId"       uuid         NOT NULL,
    "userName"     varchar(255) NOT NULL,
    "userEmail"    varchar(255),
    "userRole"     varchar(64),
    "from"         jsonb,
    "to"           jsonb,
    "changed"      jsonb,
    "occurredAt"   timestamptz  NOT NULL,
    CONSTRAINT "PK_tbl_005_audit_log" PRIMARY KEY ("idx")
);

CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_operation"   ON "tbl_005_audit_log" ("operation");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_serviceName" ON "tbl_005_audit_log" ("serviceName");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_entity"      ON "tbl_005_audit_log" ("entity");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_entityId"    ON "tbl_005_audit_log" ("entityId");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_userId"      ON "tbl_005_audit_log" ("userId");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_occurredAt"  ON "tbl_005_audit_log" ("occurredAt");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_createdAt"   ON "tbl_005_audit_log" ("createdAt");
CREATE INDEX IF NOT EXISTS "IDX_tbl_005_audit_log_id"          ON "tbl_005_audit_log" ("id");
