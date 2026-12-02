import * as dotenv from 'dotenv';
dotenv.config();

const DB_NAME = process.env.DATABASE_DB;

export const SYNCABLE_RUNNER_QUEUE = DB_NAME + '-syncable-runner-queue';
export const SYNCABLE_MAX_ATTEMPTS = 10;
export const SYNCABLE_NEXT_TOUCH_MINUTES = 2;
export const SYNCABLE_MUTEX_NAME = DB_NAME + '-syncable-mutex';
export const SYNCABLE_TICK_INTERVAL = 100;
export const SYNCABLE_JOB_INITIAL_DELAY = 100;
export const SYNCABLE_NULL_UUID = '00000000-0000-4000-8000-000000000000';
export const SYNCABLE_TABLE_NAME = 'tbl_900_syncable_entities';
export const SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME = 'tbl_901_syncable_attempt_errors';
