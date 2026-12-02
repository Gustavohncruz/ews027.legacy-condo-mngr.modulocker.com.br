import { IsInt, IsString, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class UserComplDto {
  @IsInt()
  @IsOptional()
  IDCOMPLEMENTO?: number;
  
  @IsInt()
  @IsOptional()
  IDENDERECO?: number;
  
  @IsInt()
  IDTIPOCOMPLEMENTO: number;
  
  @IsString()
  @IsOptional()
  VLCOMPLEMENTO?: string;
  
  @IsString()
  DSCOMPLEMENTO: string;
  
  @IsString()
  @IsOptional()
  UUIDTIPOCOMPLEMENTO?: string;
  
  @IsString()
  @IsOptional()
  UUIDCOMPLEMENTO?: string;
}

export class McmListIntegradorDto {
  @IsInt() IDMCM: number;
  @IsString() DSMCM: string;
  @IsInt() IDOWNER: number;
  @IsInt() IDENDERECO: number;
  @IsString() LOGRADOURO: string;
  @IsString() NUMERO: string;
  @IsString() BAIRRO: string;
  @IsString() CEP: string;
  @IsString() DSCIDADE: string;
  @IsString() UF: string;
  @IsInt() FLUSERADM: number;
  @IsString() IDSITE: string;
  @IsString() DSINSTALL: string;
  @IsString() UUIDINSTALL: string;
  @IsString() UUIDINTEGRADOR: string;
  @IsString() UUIDUSUARIOMCM: string;
  @IsString() UUIDMCM: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserComplDto)
  ENDECOMPL: UserComplDto[];
}

export class IntegradorUserSearchDto {
  @IsInt() IDUSUARIO: number;
  @IsString() NMUSUARIO: string;
  @IsString() TELEFONE: string;
  @IsString() OBS: string;
  @IsString() PSW: string;
  @IsString() SYSTEMOP: string;
  @IsString() VERSIONOP: string;
  @IsInt() STUSUARIO: number;
  @IsString() @IsOptional() GUID?: string;
  @IsString() NICKNAME: string;
  @IsInt() CADEIRANTE: number;
  @IsInt() RECEIVEINCOMMONBOXES: number;
  @IsString() UUIDUSUARIO: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => McmListIntegradorDto)
  MCMLIST: McmListIntegradorDto[];
}