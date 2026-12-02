"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uuidEquals = uuidEquals;
const uuid_1 = require("uuid");
function uuidEquals(uuid1, uuid2) {
    if (!(0, uuid_1.validate)(uuid1) || !(0, uuid_1.validate)(uuid2)) {
        return false;
    }
    return (0, uuid_1.stringify)((0, uuid_1.parse)(uuid1)) === (0, uuid_1.stringify)((0, uuid_1.parse)(uuid2));
}
//# sourceMappingURL=uuid-compare.helper.js.map