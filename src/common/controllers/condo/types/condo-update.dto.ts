import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsAscii, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, Min, ValidateNested } from "class-validator";
import { CreateDelphiCondoInterface, UpdateDelphiCondoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi-condo/create-delphi-condo.interface";
import { CreateOwnerMlTipoComplementoInterface, UpdateOwnerMlTipoComplementoInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/owner-tipo-complemento/MlOwnerMlTipoComplemento.interface";
import { EnderecoDTO } from "./endereco.dto";

export class MlOwnerMlTipoComplementoUpdateDTO implements UpdateOwnerMlTipoComplementoInterface
{
  @ApiProperty({
    example: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE",
    description: "UUID do tipo complemento",
  })
  @IsNotEmpty()
  @IsString()
  uuidTipoComplemento: string;

  @ApiPropertyOptional({
    example: "Torre",
    description: "Descrição do complemento",
  })
  @IsOptional()
  @IsString()
  dsComplemento?: string;
  
  @IsOptional()
  @IsInt()
  idOwner?: number;

  @ApiPropertyOptional({
    example: 1,
    description: "Ordem de exibição",
  })
  @IsOptional()
  @IsInt()
  ordem?: number;
}

export class MlOwnerMlTipoComplementoDTO implements CreateOwnerMlTipoComplementoInterface
{
  @ApiProperty({
    example: "Apto",
  })
  @IsNotEmpty()
  @IsString()
  dsComplemento: string;
  
  @IsOptional()
  @IsInt()
  idOwner?: number;

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()  
  @IsInt()
  ordem: number;

  @IsOptional()
  @IsString()
  uuidTipoComplemento?: string;
}

export class CondoUpdateDTO implements UpdateDelphiCondoInterface {
  @ApiProperty({
    example: "550E8400-E29B-41D4-A716-446655440000",
    description: "UUID do condomínio",
  })
  @IsNotEmpty()
  @IsString()
  uuidInstall: string;

  @ApiPropertyOptional({
    example: "CONDOMINIO COMERCIAL EASYTECH",
    description: "Nome do condomínio",
  })
  @IsOptional()
  @IsString()
  @IsAscii({ message:'Razão Social não pode conter acentos ou caracteres especiais.' })
  razaosocial?: string;

  @ApiPropertyOptional({
    example: "12345678000199",
    description: "CNPJ do condomínio",
  })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{14}$/, { message: 'O CNPJ deve conter exatamente 14 números, sem pontos, traços ou barras.' })
  cnpj?: string;

  @ApiPropertyOptional({
    example: "CCE-260405",
    description: "Identificador do site",
  })
  @IsOptional()
  @IsString()
  idSite?: string;

  @ApiPropertyOptional({
    example: "IMODULO",
    description: "Nome do integrador",
  })
  @IsOptional()
  @IsString()
  nmIntegrador?: string;

  @ApiPropertyOptional({
    example: {
      logradouro: "RUA NATAL",
      numero: "275",
      bairro: "VILA BERTIOGA",      
      cep: "07012003",
      cidade: 
        {
            dscidade: "SAO PAULO"
        }      
    },
    description: "Dados do endereço",
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EnderecoDTO) 
  endereco?: EnderecoDTO;

  @ApiPropertyOptional({
    type: [MlOwnerMlTipoComplementoUpdateDTO],
    description: "Lista de complementos vinculados",
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MlOwnerMlTipoComplementoUpdateDTO)
  tipoComplemento?: MlOwnerMlTipoComplementoUpdateDTO[];
}

export class CondoInsertDTO implements CreateDelphiCondoInterface
{
  @ApiProperty({
    example: "550E8400-E29B-41D4-A716-446655440000",
  })
  @IsNotEmpty()
  @IsString()
  uuidInstall: string;

  @ApiProperty({
    example: "CONDOMINIO COMERCIAL EASYTECH",
  })
  @IsNotEmpty()
  @IsString()
  @IsAscii({ message:'Razão Social não pode conter acentos ou caracteres especiais.' })
  razaosocial: string;

  @ApiProperty({
    example: "12345678000199",
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[0-9]{14}$/, { message: 'O CNPJ deve conter exatamente 14 números, sem pontos, traços ou barras.' })
  cnpj: string;

  @ApiPropertyOptional({
    example: "CCE-260131",
  })
  @IsOptional()
  @IsString()
  idSite?: string;

  @ApiPropertyOptional({
    example: "IMODULO",
  })
  @IsOptional()
  @IsString()
  nmIntegrador?: string;

  @ApiPropertyOptional({
    example: {
      logradouro: "RUA NATAL",
      numero: "275",
      bairro: "VILA BERTIOGA",      
      cep: "07012003",
      cidade: 
        {
            dscidade: "SAO PAULO"
        }      
    },
    description: "Dados do endereço",
  })
  @IsNotEmpty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => EnderecoDTO) 
  endereco: EnderecoDTO;

  @ApiProperty({
    type: [MlOwnerMlTipoComplementoDTO],
  })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => MlOwnerMlTipoComplementoDTO)
  tipoComplemento: MlOwnerMlTipoComplementoDTO[];
}