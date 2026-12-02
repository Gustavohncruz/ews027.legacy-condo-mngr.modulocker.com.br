"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterGenerator = void 0;
class FilterGenerator {
    static addAttribute(entity, attribute) {
        if (!FilterGenerator.filters.has(entity)) {
            FilterGenerator.filters.set(entity, []);
        }
        FilterGenerator.filters.get(entity)?.push(attribute);
    }
    static getAttributes(entity) {
        return FilterGenerator.filters.get(entity) || [];
    }
    static getFilters(entity) {
        return FilterGenerator.filters.get(entity) || [];
    }
}
exports.FilterGenerator = FilterGenerator;
FilterGenerator.filters = new Map();
//# sourceMappingURL=filter-generator.js.map