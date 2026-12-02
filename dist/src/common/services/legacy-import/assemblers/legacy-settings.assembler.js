"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacySettingsAssembler = void 0;
const common_1 = require("@nestjs/common");
const legacy_condo_snapshot_assembler_1 = require("./legacy-condo-snapshot.assembler");
let LegacySettingsAssembler = class LegacySettingsAssembler {
    assemble(operational, mcm) {
        return {
            operational: operational.map((row) => this.toSetting(row)),
            mcm: mcm.map((row) => this.toSetting(row)),
        };
    }
    toSetting(row) {
        return {
            snMcm: (0, legacy_condo_snapshot_assembler_1.toText)(row.snMcm),
            chave: (0, legacy_condo_snapshot_assembler_1.toText)(row.chave),
            valor: (0, legacy_condo_snapshot_assembler_1.toText)(row.valor),
        };
    }
};
exports.LegacySettingsAssembler = LegacySettingsAssembler;
exports.LegacySettingsAssembler = LegacySettingsAssembler = __decorate([
    (0, common_1.Injectable)()
], LegacySettingsAssembler);
//# sourceMappingURL=legacy-settings.assembler.js.map