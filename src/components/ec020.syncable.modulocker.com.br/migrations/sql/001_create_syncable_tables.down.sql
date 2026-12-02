-- ec020 syncable :: reverte tbl_900_syncable_entities + tbl_901_syncable_attempt_errors + enums + índices

DROP INDEX IF EXISTS "IDX_tbl_901_syncable_attempt_errors_id";
DROP INDEX IF EXISTS "IDX_tbl_901_syncable_attempt_errors_service_entity";
DROP INDEX IF EXISTS "IDX_tbl_901_syncable_attempt_errors_syncableId";
DROP TABLE IF EXISTS "tbl_901_syncable_attempt_errors" CASCADE;

DROP INDEX IF EXISTS "unique_entity_service_active";
DROP INDEX IF EXISTS "IDX_tbl_900_syncable_id";
DROP INDEX IF EXISTS "IDX_tbl_900_syncable_dispatch";
DROP INDEX IF EXISTS "UQ_tbl_900_syncable_entityId_service";
DROP TABLE IF EXISTS "tbl_900_syncable_entities" CASCADE;

DROP TYPE IF EXISTS "tbl_901_syncable_attempt_errors_state_enum";
DROP TYPE IF EXISTS "tbl_900_syncable_entities_state_enum";
DROP TYPE IF EXISTS "syncable_state_enum";
