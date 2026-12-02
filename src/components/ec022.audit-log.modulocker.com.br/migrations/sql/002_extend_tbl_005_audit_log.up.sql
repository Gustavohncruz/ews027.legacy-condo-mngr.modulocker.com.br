-- ec022 audit-log :: estende tbl_005_audit_log com ACTION/READ + campos HTTP + description
-- Idempotente.

ALTER TYPE "tbl_005_audit_log_operation_enum" ADD VALUE IF NOT EXISTS 'ACTION';
ALTER TYPE "tbl_005_audit_log_operation_enum" ADD VALUE IF NOT EXISTS 'READ';

ALTER TABLE "tbl_005_audit_log"
    ADD COLUMN IF NOT EXISTS "description"    text,
    ADD COLUMN IF NOT EXISTS "httpMethod"     varchar(8),
    ADD COLUMN IF NOT EXISTS "httpPath"       varchar(512),
    ADD COLUMN IF NOT EXISTS "requestBody"    jsonb,
    ADD COLUMN IF NOT EXISTS "responseStatus" smallint;
