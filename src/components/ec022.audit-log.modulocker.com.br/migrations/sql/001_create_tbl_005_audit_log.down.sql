-- ec022 audit-log :: reverte tbl_005_audit_log + enums + índices

DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_id";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_createdAt";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_occurredAt";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_userId";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_entityId";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_entity";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_serviceName";
DROP INDEX IF EXISTS "IDX_tbl_005_audit_log_operation";

DROP TABLE IF EXISTS "tbl_005_audit_log" CASCADE;

DROP TYPE IF EXISTS "tbl_005_audit_log_state_enum";
DROP TYPE IF EXISTS "tbl_005_audit_log_operation_enum";
