import { RegistryCatalogService } from "src/common/services/delphi/condo-admin-registry/registry-catalog.service";
import { RegistryQueryService } from "src/common/services/delphi/condo-admin-registry/registry-query.service";
import { RegistryCommandService } from "src/common/services/delphi/condo-admin-registry/registry-command.service";
import { RegistryDeviceService } from "src/common/services/delphi/condo-admin-registry/registry-device.service";
import { RegistryAddressDto, RegistryBoxDto, RegistryBoxesDto, RegistryComplementTypeDto, RegistryComplementTypeOrderDto, RegistryComplementTypeReplaceDto, RegistryDeliverySettingsDto, RegistryModulockerDto, RegistryModuleDto, RegistryNewModuleDto, RegistryNewModulockerDto, RegistryOwnerDto, RegistryParameterDto } from "./types/condo-admin-registry.dto";
export declare class CondoAdminRegistryController {
    private readonly catalogs;
    private readonly query;
    private readonly commands;
    private readonly device;
    constructor(catalogs: RegistryCatalogService, query: RegistryQueryService, commands: RegistryCommandService, device: RegistryDeviceService);
    handleCatalog(name: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-catalog.service").RegistryCatalogItem[]>;
    handleSearch(search?: string, offset?: string, limit?: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-query.service").RegistryPage>;
    handleCreate(body: RegistryNewModulockerDto): Promise<Record<string, unknown>>;
    handleDetails(id: string): Promise<Record<string, unknown>>;
    handleUpdate(id: string, body: RegistryModulockerDto): Promise<Record<string, unknown>>;
    handleOwner(id: string, body: RegistryOwnerDto): Promise<Record<string, unknown>>;
    handleAddress(id: string, body: RegistryAddressDto): Promise<Record<string, unknown>>;
    handleAddComplementType(id: string, body: RegistryComplementTypeDto): Promise<Record<string, unknown>>;
    handleOrderComplementTypes(id: string, body: RegistryComplementTypeOrderDto): Promise<Record<string, unknown>>;
    handleReplaceComplementType(id: string, typeId: number, body: RegistryComplementTypeReplaceDto): Promise<Record<string, unknown>>;
    handleDeleteComplementType(id: string, typeId: number): Promise<Record<string, unknown>>;
    handleDeliverySettings(id: string, body: RegistryDeliverySettingsDto): Promise<Record<string, unknown>>;
    handleAddModule(id: string, body: RegistryNewModuleDto): Promise<Record<string, unknown>>;
    handleModule(id: string, moduleId: number, body: RegistryModuleDto): Promise<Record<string, unknown>>;
    handleBoxes(id: string, body: RegistryBoxesDto): Promise<Record<string, unknown>>;
    handleBox(id: string, tag: number, body: RegistryBoxDto): Promise<Record<string, unknown>>;
    handleNormalizeBox(id: string, tag: number): Promise<import("src/common/services/delphi/condo-admin-registry/registry-device.service").RegistryNormalizeView>;
    handleNotifications(id: string, search?: string): Promise<Record<string, unknown>[]>;
    handleSendUsers(id: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-device.service").RegistrySendView>;
    handleSendConfig(id: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-device.service").RegistrySendView>;
    handleSendReset(id: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-device.service").RegistrySendView>;
    handleSendStatus(id: string, kind: string): Promise<import("src/common/services/delphi/condo-admin-registry/registry-device.service").RegistrySendView>;
    handleParameters(id: string): Promise<{
        key: string;
        value: string;
    }[]>;
    handleParameter(id: string, key: string, body: RegistryParameterDto): Promise<{
        key: string;
        value: string;
    }[]>;
    handleOperationalParameters(id: string): Promise<{
        key: string;
        value: string;
    }[]>;
    handleOperationalParameter(id: string, key: string, body: RegistryParameterDto): Promise<{
        key: string;
        value: string;
    }[]>;
    private guard;
}
