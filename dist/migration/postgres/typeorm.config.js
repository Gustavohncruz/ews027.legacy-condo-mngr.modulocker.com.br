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
    type: 'postgres',
    host: process.env.DATABASE_HOST,
    port: +process.env.DATABASE_PORT,
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_DB,
    synchronize: false,
    logging: false,
    entities: [
        path.join(__dirname, "../..", "src", "application", "models", "**", "*.entity.{ts,js}"),
    ],
    migrations: [
        path.join(__dirname, "migrations", "**", "*.ts")
    ]
});
//# sourceMappingURL=typeorm.config.js.map