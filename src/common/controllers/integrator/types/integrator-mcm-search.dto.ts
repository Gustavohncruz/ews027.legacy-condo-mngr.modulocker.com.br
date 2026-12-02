import { 
  IsInt, 
  IsString, 
  IsDate, 
  IsNumber, 
  IsArray, 
  ValidateNested, 
  IsOptional, 
  IsUUID 
} from 'class-validator';
import { Type } from 'class-transformer';

export class McmComplementoDto {
  @IsInt()
  IDCOMPLEMENTO: number;

  @IsInt()
  IDENDERECO: number;

  @IsInt()
  IDTIPOCOMPLEMENTO: number;

  @IsString()
  VLCOMPLEMENTO: string;

  @IsString()
  DSCOMPLEMENTO: string;
}

export class McmTipoComplementoDto {
  @IsInt()
  IDTIPOCOMPLEMENTO: number;

  @IsString()
  DSCOMPLEMENTO: string;

  @IsString() // Se quiser validação estrita, pode usar @IsUUID()
  UUIDTIPOCOMPLEMENTO: string;

  @IsInt()
  ORDEM: number;
}

export class AccessRestrictDto {
  @IsInt()
  IDACCESSRESTRICT: number;

  @IsString()
  DSRESTRICT: string;

  @Type(() => Date)
  @IsDate()
  DHBEGIN: Date;

  @Type(() => Date)
  @IsDate()
  DHEND: Date;
}

export class AccessPeriodDto {
  @IsInt()
  IDTEMPLATEPERIOD: number;

  @IsString()
  DSPERIOD: string;

  @IsInt()
  IDPERIOD: number;

  @IsInt()
  DAYOFWEEK: number;

  @IsString()
  DHBEGIN: string;

  @IsString()
  DHEND: string;
}

export class BoxParameterDto {
  @IsInt()
  IDPARAMETER: number;

  @IsInt()
  IDPARAMETERDETAIL: number;

  @IsString()
  KEY: string;

  @IsString()
  VALUE: string;
}

export class BoxDto {
  @IsInt()
  IDBOX: number;

  @IsOptional() // Use IsOptional caso venha nulo do banco (ex: ISNULL)
  @IsInt()
  IDPARAMETER: number;

  @IsInt()
  IDLOGICUNITY: number;

  @IsInt()
  IDSIZEBOX: number;

  @IsInt()
  STBOX: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  DHINSTALL: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  DHACTIVATION: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  DHUNINSTALL: Date;

  @IsInt()
  LINE: number;

  @IsInt()
  COLUMN: number;

  @IsInt()
  TAGR: number;

  @IsString()
  DSSIZE: string;

  @IsInt()
  HEIGHT: number;

  @IsInt()
  WIDTH: number;

  @IsInt()
  DEPTH: number;

  @IsString()
  SKU: string;

  @IsInt()
  IDTYPEBOX: number;

  @IsString()
  DSTYPEBOX: string;

  @IsInt()
  IDOWNER: number;

  @IsString()
  @IsOptional()
  DSOWNER: string;

  @IsString()
  @IsOptional()
  CNPJ: string;

  @IsInt()
  EXCLUSIVEBOX: number;

  @IsInt()
  IDBUSINESSMODEL: number;

  @IsString()
  DSBUSINESSMODEL: string;

  @IsString()
  @IsOptional()
  DSPARAMETER: string;

  @IsInt()
  IDTEMPLATEBOXDETAIL: number;

  @IsInt()
  CHANNEL: number;

  @IsInt()
  TAG: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BoxParameterDto)
  PARAMETERS: BoxParameterDto[];
}

export class ModuleDto {
  @IsInt()
  IDMODULE: number;

  @IsInt()
  IDMCM: number;

  @IsInt()
  NRORDER: number;

  @IsString()
  DSMODULE: string;

  @IsString()
  @IsOptional()
  OBS: string;

  @IsString()
  SNMODULE: string;

  @IsInt()
  BRIDGEUID: number;

  @IsInt()
  BRIDGEADDR: number;

  @IsInt()
  IDTEMPLATEBOX: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BoxDto)
  BOX: BoxDto[];
}

export class RegisterMCMDto {
  @IsInt()
  IDMCM: number;

  @IsInt()
  IDENDERECO: number;

  @IsInt()
  IDMODELOMCM: number;

  @IsString()
  IDSITE: string;

  @IsString()
  DSINSTALL: string;

  @IsString()
  UUIDINSTALL: string;

  @IsString()
  UUIDMCM: string;

  @IsString()
  SNMCM: string;

  @Type(() => Date)
  @IsDate()
  DHINSTALACAO: Date;

  @Type(() => Date)
  @IsDate()
  DHATIVACAO: Date;

  @IsString()
  UID: string;

  @IsString()
  SEED: string;

  @IsString()
  DSMCM: string;

  @IsString()
  @IsOptional()
  OBS: string;

  @IsString()
  @IsOptional()
  CONNID: string;

  @IsNumber()
  LAT: number;

  @IsNumber()
  LON: number;

  @IsString()
  IP: string;

  @IsString()
  LOGRADOURO: string;

  @IsString()
  NUMERO: string;

  @IsString()
  BAIRRO: string;

  @IsString()
  CEP: string;

  @IsString()
  DSCIDADE: string;

  @IsString()
  DSUF: string;

  // Relações N:N ou 1:N
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => McmComplementoDto)
  COMPLEMENTO: McmComplementoDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => McmTipoComplementoDto)
  TIPOCOMPLEMENTO: McmTipoComplementoDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccessRestrictDto)
  RESTRICTIONS: AccessRestrictDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccessPeriodDto)
  ACCESSPERIOD: AccessPeriodDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModuleDto)
  MODULE: ModuleDto[];
}