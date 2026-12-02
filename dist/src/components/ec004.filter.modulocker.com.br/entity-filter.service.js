"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityFilterservice = exports.UrlArgsDto = exports.FormatType = exports.GetQueryType = void 0;
const query_result_interface_1 = require("./../ec010.types.modulocker.com.br/base-query-result/query-result.interface");
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const account_types_enum_1 = require("../ec010.types.modulocker.com.br/account/account-types.enum");
const exceljs = require("exceljs");
var GetQueryType;
(function (GetQueryType) {
    GetQueryType["size"] = "size";
    GetQueryType["filters"] = "filters";
    GetQueryType["list"] = "list";
    GetQueryType["export"] = "export";
})(GetQueryType || (exports.GetQueryType = GetQueryType = {}));
var FormatType;
(function (FormatType) {
    FormatType["csv"] = "csv";
    FormatType["excel"] = "excel";
})(FormatType || (exports.FormatType = FormatType = {}));
class UrlArgsDto {
}
exports.UrlArgsDto = UrlArgsDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(account_types_enum_1.AccountTypes),
    __metadata("design:type", String)
], UrlArgsDto.prototype, "account", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(GetQueryType),
    __metadata("design:type", String)
], UrlArgsDto.prototype, "args", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(FormatType),
    __metadata("design:type", String)
], UrlArgsDto.prototype, "format", void 0);
class EntityFilterservice {
    expandData(settings, dataInfo) {
        let dataOut = [];
        for (const data of dataInfo) {
            let expanded = false;
            for (const setting of settings) {
                if (setting.expand === true) {
                    let path = setting.attribute.split('.');
                    let originalAttribute = data;
                    let i = 0;
                    do {
                        originalAttribute = originalAttribute?.[path[i]]
                            ??
                                undefined;
                    } while ((i++ < path.length - 1) && !(0, class_validator_1.isArray)(originalAttribute));
                    if (originalAttribute?.length > 0) {
                        for (const original of originalAttribute) {
                            let newObject = {};
                            delete data.residentsAccounts;
                            Object.assign(newObject, data);
                            newObject[setting.remap] = original;
                            dataOut.push(newObject);
                            expanded = true;
                        }
                    }
                }
            }
            if (expanded === false)
                dataOut.push(data);
        }
        return dataOut;
    }
    async createFile(settings, data, excel, worksheetName) {
        try {
            const workbook = new exceljs.Workbook();
            const worksheet = workbook.addWorksheet(worksheetName);
            let headerRow = settings.map((setting) => setting.header);
            worksheet.addRow(headerRow);
            worksheet.getRow(1).eachCell((cell) => {
                cell.font = { bold: true };
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
            });
            data = this.expandData(settings, data);
            data.forEach((row) => {
                let rowData = settings.map((setting) => {
                    if (setting.remap)
                        return;
                    let path = setting.attribute.split('.');
                    let attribute = row;
                    for (const pth of path)
                        attribute = attribute?.[pth] ?? undefined;
                    if (typeof attribute === 'boolean')
                        attribute = attribute ? 'Sim' : 'Não';
                    if (setting.replaceEnum) {
                        for (const replace of setting.replaceEnum)
                            if (attribute === replace.enumValue)
                                attribute = replace.label;
                    }
                    if (setting?.scale !== undefined)
                        attribute = attribute * setting.scale;
                    return attribute ?? setting.default ?? '-';
                });
                worksheet.addRow(rowData);
            });
            worksheet.columns.forEach((column, i) => {
                let maxLength = 0;
                column.eachCell({ includeEmpty: true }, (cell) => {
                    let cellValue = cell.value;
                    if (typeof cellValue === 'number') {
                        cellValue = cellValue.toFixed(2);
                    }
                    else if (cellValue instanceof Date) {
                        const date = cellValue;
                        cellValue = `${date.getDate().toString().padStart(2, '0')}/` +
                            `${(date.getMonth() + 1).toString().padStart(2, '0')}/` +
                            `${date.getFullYear()} ` +
                            `${date.getHours().toString().padStart(2, '0')}:` +
                            `${date.getMinutes().toString().padStart(2, '0')}:` +
                            `${date.getSeconds().toString().padStart(2, '0')}`;
                        cell.value = cellValue;
                    }
                    else if (typeof cellValue === 'boolean') {
                        cellValue = cellValue ? 'Sim' : 'Não';
                    }
                    else if (cellValue === null || cellValue === undefined) {
                        cellValue = '';
                    }
                    const columnLength = cellValue.toString().length;
                    if (columnLength > maxLength) {
                        maxLength = columnLength;
                    }
                    cell.alignment = { horizontal: 'left', vertical: 'middle' };
                });
                column.width = maxLength < 10 ? 10 : maxLength;
            });
            let buffer;
            if (excel) {
                buffer = await workbook.xlsx.writeBuffer();
            }
            else {
                buffer = await workbook.csv.writeBuffer();
            }
            return buffer;
        }
        catch (e) {
            common_1.Logger.debug('Erro conversao XLS:' + e?.message);
        }
    }
    static async execute(args, instance, filter, filterClass, user = undefined) {
        let accountType = account_types_enum_1.AccountTypes[args.account];
        if (typeof accountType === undefined)
            throw new common_1.BadRequestException(`O tipo da conta informado é inválido:${args.account},esperado é:${Object.keys(account_types_enum_1.AccountTypes).filter((element) => element.length > 3)}`);
        if (args?.args) {
            switch (args?.args) {
                case GetQueryType.size:
                    return await instance.count(filter, accountType, user);
                case GetQueryType.filters:
                    return new filterClass().getFilterQuery(accountType);
                case GetQueryType.export:
                    let result = await instance.list(filter, accountType, user);
                    return await instance.createFile(new filterClass().getColumnsToExport(), result, args.format === FormatType.excel, new filterClass().getWorksheetName());
                default:
                    throw new Error(`A opção ${args?.args} não existe. Você pode utilizar size ou filters`);
            }
        }
        const result = await instance.list(filter, accountType, user);
        if (!result || result.length < 1)
            throw new common_2.HttpException('Sem registros', common_2.HttpStatus.NO_CONTENT);
        return new query_result_interface_1.IQueuryResult(result, {
            offset: filter.offset,
            limit: filter.limit,
            size: result.length,
            total: await instance.count(filter, accountType, user)
        });
    }
    static async executeForAccount(args, instance, filter, filterClass, user = undefined) {
        let accountType = account_types_enum_1.AccountTypes[args.account];
        if (typeof accountType === undefined)
            throw new common_1.BadRequestException(`O tipo da conta informado é inválido:${args.account},esperado é:${Object.keys(account_types_enum_1.AccountTypes).filter((element) => element.length > 3)}`);
        if (args?.args) {
            switch (args?.args) {
                case GetQueryType.size:
                    return await instance.count(filter, accountType, user);
                case GetQueryType.filters:
                    return new filterClass().getFilterQuery(accountType);
                case GetQueryType.export:
                    let result = await instance.list(filter, accountType, user);
                    return await instance.createFile(new filterClass().getColumnsToExport(), result, args.format === FormatType.excel, new filterClass().getWorksheetName());
                default:
                    throw new Error(`A opção ${args?.args} não existe. Você pode utilizar size ou filters`);
            }
        }
        const result = await instance.list(filter, accountType, user);
        if (!result || result.length < 1)
            throw new common_2.HttpException('Sem registros', common_2.HttpStatus.NO_CONTENT);
        return new query_result_interface_1.IQueryResultForAccount(result, {
            offset: filter.offset,
            limit: filter.limit,
            size: result.length,
            total: await instance.count(filter, accountType, user)
        }, accountType);
    }
}
exports.EntityFilterservice = EntityFilterservice;
//# sourceMappingURL=entity-filter.service.js.map