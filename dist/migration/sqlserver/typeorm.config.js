"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const tsconfig_paths_1 = require("tsconfig-paths");
const path = require("path");
require('dotenv').config();
(0, tsconfig_paths_1.register)({
    baseUrl: path.join(__dirname, "../.."),
    paths: {
        "src/*": ["src/*"]
    }
});
exports.default = new typeorm_1.DataSource({
    type: 'mssql',
    host: process.env.DATABASE_HOST_LEGACY,
    port: +process.env.DATABASE_PORT_LEGACY,
    username: process.env.DATABASE_USER_LEGACY,
    password: process.env.DATABASE_PASSWORD_LEGACY,
    database: process.env.DATABASE_DB_LEGACY,
    synchronize: false,
    logging: false,
    options: {
        encrypt: true,
        enableArithAbort: true,
        trustServerCertificate: true,
    },
    entities: [
        path.join(__dirname, "../..", "src", "common", "models", "delphi", "**", "*.entity.{ts,js}"),
    ],
    migrations: [
        path.join(__dirname, "migrations", "**", "*.ts")
    ]
});
//# sourceMappingURL=typeorm.config.js.map