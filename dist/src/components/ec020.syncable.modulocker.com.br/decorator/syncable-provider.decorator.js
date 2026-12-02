"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncableProvider = exports.SYNCABLE_PROVIDER_OPTIONS = exports.SYNCABLE_ENTITY_BINDINGS = exports.SYNCABLE_PROVIDER_METADATA = void 0;
exports.getProviderOptions = getProviderOptions;
exports.getEntityBindings = getEntityBindings;
exports.hasEntityBindings = hasEntityBindings;
exports.getAllBoundEntities = getAllBoundEntities;
const common_1 = require("@nestjs/common");
exports.SYNCABLE_PROVIDER_METADATA = 'SYNCABLE_PROVIDER_METADATA';
exports.SYNCABLE_ENTITY_BINDINGS = new Map();
exports.SYNCABLE_PROVIDER_OPTIONS = new Map();
const SyncableProvider = (options) => {
    exports.SYNCABLE_PROVIDER_OPTIONS.set(options.name, options);
    if (options.entityBinding?.enabled) {
        const binding = options.entityBinding;
        const entity = binding.entity;
        const config = {
            ...binding,
            idField: binding.idField ?? 'id',
            events: binding.events ?? ['onCreate'],
        };
        const existing = exports.SYNCABLE_ENTITY_BINDINGS.get(entity) || [];
        existing.push({ serviceName: options.name, config });
        exports.SYNCABLE_ENTITY_BINDINGS.set(entity, existing);
    }
    return (0, common_1.SetMetadata)(exports.SYNCABLE_PROVIDER_METADATA, options);
};
exports.SyncableProvider = SyncableProvider;
function getProviderOptions(name) {
    return exports.SYNCABLE_PROVIDER_OPTIONS.get(name);
}
function getEntityBindings(entity) {
    return exports.SYNCABLE_ENTITY_BINDINGS.get(entity) || [];
}
function hasEntityBindings(entity) {
    return exports.SYNCABLE_ENTITY_BINDINGS.has(entity);
}
function getAllBoundEntities() {
    return Array.from(exports.SYNCABLE_ENTITY_BINDINGS.keys());
}
//# sourceMappingURL=syncable-provider.decorator.js.map