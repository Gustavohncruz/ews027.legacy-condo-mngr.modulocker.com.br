"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetArgs = void 0;
exports.executeQuery = executeQuery;
const common_1 = require("@nestjs/common");
var GetArgs;
(function (GetArgs) {
    GetArgs["size"] = "size";
    GetArgs["queries"] = "queries";
})(GetArgs || (exports.GetArgs = GetArgs = {}));
async function executeQuery(args, filter, list, count, queries) {
    if (typeof args !== 'undefined') {
        switch (args) {
            case GetArgs.size:
                return await count(filter);
            case GetArgs.queries:
                return await queries();
            default:
                throw new common_1.HttpException('Opcao inválida', 400);
        }
    }
    const result = await list(filter);
    if (!result || result.length < 1)
        throw new common_1.HttpException('Sem registros', 204);
    return result.map((res) => res.serialize());
}
//# sourceMappingURL=endpoint-get-args.enum.js.map