import { IQueryResultForAccount, IQueuryResult } from './../ec010.types.modulocker.com.br/base-query-result/query-result.interface';
import { BadRequestException, Inject, Logger } from '@nestjs/common';
import { HttpException, HttpStatus } from '@nestjs/common';
import { FilterDTO } from './filter.dto';
import { IsEnum, IsNotEmpty, IsOptional, isArray } from "class-validator"
import { AccountTypes } from '../ec010.types.modulocker.com.br/account/account-types.enum';
import * as exceljs from 'exceljs';
import { FilterExportColumn } from './Model.filter';


/**
 * 
 */
export enum GetQueryType {
    size = 'size',
    filters = 'filters',
    list = 'list',
    export = 'export',
}

export enum FormatType {
    csv = 'csv',
    excel = 'excel',
}

interface IUrlArgsDto {
    account: string | AccountTypes;
    args?: GetQueryType;
}

/**
 * 
 */
export class UrlArgsDto implements IUrlArgsDto {
    @IsNotEmpty()
    @IsEnum(AccountTypes)
    account: string

    @IsOptional()
    @IsEnum(GetQueryType)
    args?: GetQueryType

    @IsOptional()
    @IsEnum(FormatType)
    format?: FormatType
}

/**
 * 
 */
export abstract class EntityFilterservice {

    abstract list(filter: FilterDTO, account: AccountTypes, user: any): Promise<any[]>;

    abstract count(filter: FilterDTO, account: AccountTypes, user: any): Promise<number>;

    /**
     * @brief
     * @param settings 
     * @param data 
     */
    private expandData(settings: FilterExportColumn[], dataInfo: any[]): any[] {
        let dataOut =  [];

        for(const data of dataInfo) {

            let expanded:boolean = false;

            for(const setting of settings) {

                if(setting.expand === true) {

                    let path = setting.attribute.split('.');
                    let originalAttribute = data;
                    let i=0;

                    do {

                        originalAttribute = originalAttribute?.[path[i]] 
                                            ?? 
                                            undefined  
                    }
                    while( (i++ < path.length-1) && !isArray(originalAttribute));                    

                    if(originalAttribute?.length > 0) {

                        for(const original of originalAttribute) {

                            let newObject = {};
                            delete data.residentsAccounts;
                            Object.assign(newObject, data);
                            newObject[setting.remap] = original
                            dataOut.push(newObject);
                            expanded = true;
                        }

                    }
                }
            }

            if(expanded === false)
              dataOut.push(data);
        }

        return dataOut;
    }

    /**
     * @brief Gera os arquivos XLS ou CSV a partir da coleção de dados
     * @param settings 
     * @param data 
     * @param excel 
     * @param worksheetName 
     * @returns 
     */
    protected async createFile(settings: FilterExportColumn[],data: any[], excel: boolean, worksheetName: string, ): Promise<any> {

        try {

            const workbook = new exceljs.Workbook();
            const worksheet = workbook.addWorksheet(worksheetName);
    
            let headerRow:string[]  = settings.map((setting)=>setting.header);
            worksheet.addRow(headerRow);
    
            worksheet.getRow(1).eachCell((cell) => {
                cell.font = { bold: true };
                cell.alignment = { horizontal: 'center', vertical: 'middle' }; // Center align headers
            });

            
            data = this.expandData(settings,data);
    
            // Add data rows
            data.forEach((row) => {

                let rowData = settings.map((setting) => {

                    if(setting.remap) return;

                    let path = setting.attribute.split('.');
                    let attribute = row;

                    for(const pth of path)
                      attribute = attribute?.[pth] ?? undefined;

                    if(typeof attribute === 'boolean')
                      attribute = attribute ? 'Sim' : 'Não';

                    if(setting.replaceEnum) {

                        for(const replace of setting.replaceEnum)
                          if(attribute === replace.enumValue)
                            attribute = replace.label;
                    }

                    if(setting?.scale !== undefined)
                        attribute = attribute * setting.scale;

                    return attribute ?? setting.default ?? '-'
                });

                worksheet.addRow(rowData);
            });
    
            // Adjust column widths
            worksheet.columns.forEach((column, i) => {
                let maxLength = 0;
                column.eachCell({ includeEmpty: true }, (cell) => {
                    let cellValue = cell.value;

                    // Format the cell value as a string
                    if (typeof cellValue === 'number') {
                        cellValue = cellValue.toFixed(2);
                    } else if (cellValue instanceof Date) {
                        const date = cellValue as Date;
                        cellValue = `${date.getDate().toString().padStart(2, '0')}/` +
                                    `${(date.getMonth() + 1).toString().padStart(2, '0')}/` +
                                    `${date.getFullYear()} ` +
                                    `${date.getHours().toString().padStart(2, '0')}:` +
                                    `${date.getMinutes().toString().padStart(2, '0')}:` +
                                    `${date.getSeconds().toString().padStart(2, '0')}`;
                        cell.value = cellValue; // Update the cell value to the formatted date string
                    } else if (typeof cellValue === 'boolean') {
                        cellValue = cellValue ? 'Sim' : 'Não';
                    } else if (cellValue === null || cellValue === undefined) {
                        cellValue = '';
                    }

                    const columnLength = cellValue.toString().length;
                    if (columnLength > maxLength) {
                        maxLength = columnLength;
                    }

                    // Set cell alignment based on column index or specific conditions
                    cell.alignment = { horizontal: 'left', vertical: 'middle' }; // Left align data
                });
                column.width = maxLength < 10 ? 10 : maxLength;
            });
    
    
            let buffer: exceljs.Buffer;
            if (excel) {
                buffer = await workbook.xlsx.writeBuffer();
            } else {
                buffer = await workbook.csv.writeBuffer();
            }
    
            return buffer;

        } catch (e) {

            Logger.debug('Erro conversao XLS:' + e?.message);
        }
    }    

    /**
     * @brief executa a ação do filtro para o perfil sem restrições
     * @param args 
     * @param instance 
     * @param filter 
     * @param filterClass 
     * @param user 
     * @returns 
     */
    static async execute(args: UrlArgsDto, instance: EntityFilterservice, filter: FilterDTO, filterClass: any, user: any = undefined): Promise<IQueuryResult<any> | number | any> {

        let accountType = AccountTypes[args.account as any as string];
        if (typeof accountType === undefined)
            throw new BadRequestException(`O tipo da conta informado é inválido:${args.account},esperado é:${Object.keys(AccountTypes).filter((element) => element.length > 3)}`)

        if (args?.args) {

            switch (args?.args) {
                case GetQueryType.size:
                    return await instance.count(filter, accountType, user);
                case GetQueryType.filters:
                    return new filterClass().getFilterQuery(accountType);
                case GetQueryType.export:
                    let result = await instance.list(filter, accountType, user);
                    return await instance.createFile( new filterClass().getColumnsToExport(),result, args.format === FormatType.excel, new filterClass().getWorksheetName());
                default:
                    throw new Error(`A opção ${args?.args} não existe. Você pode utilizar size ou filters`)
            }
        }

        const result = await instance.list(filter, accountType, user);
        if (!result || result.length < 1)
            throw new HttpException('Sem registros', HttpStatus.NO_CONTENT);

        return new IQueuryResult(result, {
            offset: filter.offset,
            limit: filter.limit,
            size: result.length,
            total: await instance.count(filter, accountType, user)
        })
    }

    /**
     * @brief executa a ação do filtro para contas que podem ter restrições
     * @param args 
     * @param instance 
     * @param filter 
     * @param filterClass 
     * @param user 
     * @returns 
     */
    static async executeForAccount(args: UrlArgsDto, instance: EntityFilterservice, filter: FilterDTO, filterClass: any, user: any = undefined): Promise<IQueuryResult<any> | number | any> {

        let accountType = AccountTypes[args.account as any as string];
        if (typeof accountType === undefined)
            throw new BadRequestException(`O tipo da conta informado é inválido:${args.account},esperado é:${Object.keys(AccountTypes).filter((element) => element.length > 3)}`)

        if (args?.args) {

            switch (args?.args) {
                case GetQueryType.size:
                    return await instance.count(filter, accountType, user);
                case GetQueryType.filters:
                    return new filterClass().getFilterQuery(accountType);
                case GetQueryType.export:
                    let result = await instance.list(filter, accountType, user);
                    return await instance.createFile( new filterClass().getColumnsToExport(), result,  args.format === FormatType.excel, new filterClass().getWorksheetName());
                default:
                    throw new Error(`A opção ${args?.args} não existe. Você pode utilizar size ou filters`)
            }
        }

        const result = await instance.list(filter, accountType, user);
        if(!result || result.length<1)
          throw new HttpException('Sem registros', HttpStatus.NO_CONTENT);

        return new IQueryResultForAccount(result,{
                    offset: filter.offset,
                    limit: filter.limit,
                    size: result.length,
                    total: await instance.count(filter, accountType, user)
                },
                accountType);
    }    
}