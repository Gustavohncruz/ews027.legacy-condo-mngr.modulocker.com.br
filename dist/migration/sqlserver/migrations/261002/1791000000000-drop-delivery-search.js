"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DropDeliverySearch1791000000000 = void 0;
class DropDeliverySearch1791000000000 {
    async up(queryRunner) {
        await queryRunner.query(`DROP TRIGGER IF EXISTS TR_902_DELIVERY_SEARCH_TRANSACAO;`);
        await queryRunner.query(`DROP TRIGGER IF EXISTS TR_902_DELIVERY_SEARCH_LOCACAO;`);
        await queryRunner.query(`DROP TRIGGER IF EXISTS TR_902_DELIVERY_SEARCH_USUARIO;`);
        await queryRunner.query(`DROP VIEW IF EXISTS VW_902_DELIVERY_SEARCH_SOURCE;`);
        await queryRunner.query(`DROP TABLE IF EXISTS tbl_902_delivery_search;`);
    }
    async down() { }
}
exports.DropDeliverySearch1791000000000 = DropDeliverySearch1791000000000;
//# sourceMappingURL=1791000000000-drop-delivery-search.js.map