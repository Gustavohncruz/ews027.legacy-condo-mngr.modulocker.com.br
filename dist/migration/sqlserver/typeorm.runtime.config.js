"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const path = require("path");
exports.default = new typeorm_1.DataSource({
    type: 'mssql',
    host: process.env.DATABASE_HOST_LEGACY,
    port: +process.env.DATABASE_PORT_LEGACY,
    username: process.env.DATABASE_USER_LEGACY,
    password: process.env.DATABASE_PASSWORD_LEGACY,
    database: process.env.DATABASE_DB_LEGACY,
    synchronize: false,
    logging: true,
    requestTimeout: 600_000,
    options: {
        encrypt: true,
        enableArithAbort: true,
        trustServerCertificate: true,
        useUTC: true,
    },
    migrations: [
        path.join(__dirname, "migrations", "**", "*.js"),
    ],
});
//# sourceMappingURL=typeorm.runtime.config.js.map