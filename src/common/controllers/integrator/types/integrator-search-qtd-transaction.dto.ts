import { IsInt, IsString, IsOptional, IsDateString } from 'class-validator';
import { ITransactionIntegracao, ITransactionQtd } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface';

export class TransactionIntegracaoDto implements ITransactionIntegracao {
  @IsString() 
  @IsOptional() 
  UUIDTRANSACAO?: string;

  @IsString() 
  @IsOptional() 
  UUIDUSUARIO?: string;
  
  @IsString() 
  @IsOptional() 
  DHTRANSACAO?: string;

  @IsString() 
  @IsOptional() 
  UUIDINTEGRADOR?: string;
  
  @IsString() 
  @IsOptional() 
  UUIDINSTALL?: string;
  
  @IsString() 
  @IsOptional() 
  UUIDMCM?: string;
  
  @IsInt() 
  @IsOptional() 
  BOX?: number;
  
  @IsInt() 
  @IsOptional() 
  STTRANSACAO?: number;
  
  @IsString() 
  @IsOptional() 
  TICKET?: string;
  
  @IsString() 
  @IsOptional() 
  SIZE?: string;
  
  // Usando DateString caso o client mande formato ISO (ex: "2024-10-09T10:00:00.000Z")
  @IsDateString() 
  @IsOptional() 
  DHINICIO?: string;
  
  @IsDateString() 
  @IsOptional() 
  DHFIM?: string;

  @IsString() 
  @IsOptional() 
  DSINSTALL?: string;
  
  @IsString() 
  @IsOptional() 
  DSMCM?: string;
  
  @IsString() 
  @IsOptional() 
  NMUSUARIO?: string;
  
  @IsString() 
  @IsOptional() 
  PSW?: string;
}

export class TransactionQtdDto implements ITransactionQtd {
  @IsInt()
  QTD: number;
}