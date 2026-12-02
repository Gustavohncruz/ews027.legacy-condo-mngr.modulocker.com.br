import { IsInt, IsString } from 'class-validator';

export class IntegratorUserQtdDto {
  @IsInt()
  QTD: number;
}

// Convertido apenas para manter a paridade com seu código original (TUserCompl)
export class UserComplDto {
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
  
  @IsString()
  UUIDTIPOCOMPLEMENTO: string;
  
  @IsString()
  UUIDCOMPLEMENTO: string;
}