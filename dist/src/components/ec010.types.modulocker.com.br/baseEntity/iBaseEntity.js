"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityLifeStateOwnerLabels = exports.EntityLifeStateUserLabels = exports.EntityLifeStateLabels = exports.EntityLifeStateNames = exports.EntityLifeOwnerState = exports.EntityLifeUserState = exports.EntityLifeState = void 0;
var EntityLifeState;
(function (EntityLifeState) {
    EntityLifeState[EntityLifeState["active"] = 0] = "active";
    EntityLifeState[EntityLifeState["inactive"] = 1] = "inactive";
    EntityLifeState[EntityLifeState["toDeleteLater"] = 2] = "toDeleteLater";
    EntityLifeState[EntityLifeState["locked"] = 3] = "locked";
})(EntityLifeState || (exports.EntityLifeState = EntityLifeState = {}));
var EntityLifeUserState;
(function (EntityLifeUserState) {
    EntityLifeUserState[EntityLifeUserState["active"] = 0] = "active";
    EntityLifeUserState[EntityLifeUserState["inactive"] = 1] = "inactive";
    EntityLifeUserState[EntityLifeUserState["locked"] = 3] = "locked";
})(EntityLifeUserState || (exports.EntityLifeUserState = EntityLifeUserState = {}));
var EntityLifeOwnerState;
(function (EntityLifeOwnerState) {
    EntityLifeOwnerState[EntityLifeOwnerState["active"] = 0] = "active";
    EntityLifeOwnerState[EntityLifeOwnerState["inactive"] = 1] = "inactive";
})(EntityLifeOwnerState || (exports.EntityLifeOwnerState = EntityLifeOwnerState = {}));
var EntityLifeStateNames;
(function (EntityLifeStateNames) {
    EntityLifeStateNames["active"] = "active";
    EntityLifeStateNames["inactive"] = "inactive";
    EntityLifeStateNames["toDeleteLater"] = "toDeleteLater";
    EntityLifeStateNames["locked"] = "locked";
})(EntityLifeStateNames || (exports.EntityLifeStateNames = EntityLifeStateNames = {}));
var EntityLifeStateLabels;
(function (EntityLifeStateLabels) {
    EntityLifeStateLabels["active"] = "Ativo";
    EntityLifeStateLabels["inactive"] = "Inativo";
    EntityLifeStateLabels["toDeleteLater"] = "Para deletar depois";
    EntityLifeStateLabels["locked"] = "Bloqueado";
})(EntityLifeStateLabels || (exports.EntityLifeStateLabels = EntityLifeStateLabels = {}));
var EntityLifeStateUserLabels;
(function (EntityLifeStateUserLabels) {
    EntityLifeStateUserLabels["active"] = "Ativo";
    EntityLifeStateUserLabels["inactive"] = "Inativo";
    EntityLifeStateUserLabels["locked"] = "Bloqueado";
})(EntityLifeStateUserLabels || (exports.EntityLifeStateUserLabels = EntityLifeStateUserLabels = {}));
var EntityLifeStateOwnerLabels;
(function (EntityLifeStateOwnerLabels) {
    EntityLifeStateOwnerLabels["active"] = "Ativo";
    EntityLifeStateOwnerLabels["inactive"] = "Inativo";
})(EntityLifeStateOwnerLabels || (exports.EntityLifeStateOwnerLabels = EntityLifeStateOwnerLabels = {}));
//# sourceMappingURL=iBaseEntity.js.map