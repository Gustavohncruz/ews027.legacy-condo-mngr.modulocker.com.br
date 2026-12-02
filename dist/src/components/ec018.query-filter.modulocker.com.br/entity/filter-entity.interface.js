"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityLifeState = void 0;
var EntityLifeState;
(function (EntityLifeState) {
    EntityLifeState[EntityLifeState["active"] = 0] = "active";
    EntityLifeState[EntityLifeState["inactive"] = 1] = "inactive";
    EntityLifeState[EntityLifeState["toDeleteLater"] = 2] = "toDeleteLater";
    EntityLifeState[EntityLifeState["locked"] = 3] = "locked";
})(EntityLifeState || (exports.EntityLifeState = EntityLifeState = {}));
//# sourceMappingURL=filter-entity.interface.js.map