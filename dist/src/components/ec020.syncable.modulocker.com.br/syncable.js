"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME = exports.SYNCABLE_TABLE_NAME = exports.SYNCABLE_NULL_UUID = exports.SYNCABLE_JOB_INITIAL_DELAY = exports.SYNCABLE_TICK_INTERVAL = exports.SYNCABLE_MUTEX_NAME = exports.SYNCABLE_NEXT_TOUCH_MINUTES = exports.SYNCABLE_MAX_ATTEMPTS = exports.SYNCABLE_RUNNER_QUEUE = void 0;
const dotenv = require("dotenv");
dotenv.config();
const DB_NAME = process.env.DATABASE_DB;
exports.SYNCABLE_RUNNER_QUEUE = DB_NAME + '-syncable-runner-queue';
exports.SYNCABLE_MAX_ATTEMPTS = 10;
exports.SYNCABLE_NEXT_TOUCH_MINUTES = 2;
exports.SYNCABLE_MUTEX_NAME = DB_NAME + '-syncable-mutex';
exports.SYNCABLE_TICK_INTERVAL = 100;
exports.SYNCABLE_JOB_INITIAL_DELAY = 100;
exports.SYNCABLE_NULL_UUID = '00000000-0000-4000-8000-000000000000';
exports.SYNCABLE_TABLE_NAME = 'tbl_900_syncable_entities';
exports.SYNCABLE_ATTEMPT_ERRORS_TABLE_NAME = 'tbl_901_syncable_attempt_errors';
//# sourceMappingURL=syncable.js.map