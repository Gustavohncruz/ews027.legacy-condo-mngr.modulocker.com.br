"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEARCHABLE_METADATA_KEY = exports.SearchColumnType = void 0;
exports.Searchable = Searchable;
exports.getSearchableColumns = getSearchableColumns;
const common_1 = require("@nestjs/common");
var SearchColumnType;
(function (SearchColumnType) {
    SearchColumnType["TEXT"] = "text";
    SearchColumnType["NUMERIC"] = "numeric";
    SearchColumnType["ENUM"] = "enum";
    SearchColumnType["RELATION"] = "relation";
    SearchColumnType["DATE"] = "date";
})(SearchColumnType || (exports.SearchColumnType = SearchColumnType = {}));
exports.SEARCHABLE_METADATA_KEY = 'searchable_columns';
function Searchable(columns) {
    return (0, common_1.SetMetadata)(exports.SEARCHABLE_METADATA_KEY, columns);
}
function getSearchableColumns(target) {
    return Reflect.getMetadata(exports.SEARCHABLE_METADATA_KEY, target);
}
//# sourceMappingURL=searchable.decorator.js.map