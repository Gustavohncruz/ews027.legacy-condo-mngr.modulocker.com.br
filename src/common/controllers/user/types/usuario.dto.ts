import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsDate, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";
import { ComplementoInsertInterface, ModulockerGrupoInsertInterface, UsuarioInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/user/usuario.interface";

export class ComplementoInsertDTO implements ComplementoInsertInterface {
	@ApiPropertyOptional({
		description: "UUID do complemento",
		example: "550E8400-E29B-41D4-A716-446655440002",
	})
	@IsOptional()
	@IsString()
	uuidComplemento?: string;

	@ApiProperty({
		description: "Descrição do complemento",
		example: "Torre",
	})
	@IsNotEmpty()
	@IsString()
	dsComplemento: string;

	@ApiProperty({
		description: "Valor do complemento",
		example: "A",
	})
	@IsNotEmpty()
	@IsString()
	vlComplemento: string;
}

export class ModulockerGrupoInsertDTO implements ModulockerGrupoInsertInterface {
	@ApiProperty({
		description: "SerialNumber do Modulocker",
		example: "",
	})
	@IsNotEmpty({ message: 'O campo snMcm não pode ser vazio.' })
	@IsString()
	snMcm: string;

	@ApiPropertyOptional({
		description: "Flag administrador",
		example: 1,
	})
	@IsOptional()
	@IsInt()
	flUserAdm?: number;

	@ApiPropertyOptional({
		description: "Status usuário",
		example: 1,
	})
	@IsOptional()
	@IsInt()
	stUsuario?: number;

	@ApiPropertyOptional({
		description: "Acesso app gestão",
		example: 1,
	})
	@IsOptional()
	@IsInt()
	flManagementApp?: number;

	@ApiPropertyOptional({
		description: "Lista de complementos",
		type: [ComplementoInsertDTO],
	})
	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ComplementoInsertDTO)
	complemento?: ComplementoInsertDTO[];
}

export class UsuarioInsertDTO implements UsuarioInsertInterface {
	@ApiProperty({
		description: "Nome do usuário",
		example: "JOAO DA SILVA",
	})
	@IsNotEmpty()
	@IsString()
	nmUsuario?: string;

	@ApiPropertyOptional({
		description: "CPF do usuário",
		example: "12345678901",
	})
	@IsOptional()
	@IsString()
	cpf?: string;

	@ApiProperty({
		description: "Telefone do usuário",
		example: "5511999998888",
	})
	@IsNotEmpty()
	@IsString()
	telefone?: string;

	@IsOptional()
	@IsString()
	email?: string;

	@ApiPropertyOptional({
		description: "Token do usuário",
		example: "abc123token",
	})
	@IsOptional()
	@IsString()
	token?: string;

	@IsOptional()
	@IsString()
	obs?: string;

	@IsOptional()
	@IsString()
	login?: string;

	@IsOptional()
	@IsString()
	senha?: string;

	@ApiPropertyOptional({
		description: "Token SMS",
		example: "998877",
	})
	@IsOptional()
	@IsString()
	smsToken?: string;

	@ApiPropertyOptional({
		description: "Sistema operacional",
		example: "ANDROID",
	})
	@IsOptional()
	@IsString()
	systemOp?: string;

	@ApiPropertyOptional({
		description: "Versão do sistema operacional",
		example: "14",
	})
	@IsOptional()
	@IsString()
	versionOp?: string;

	@IsOptional()
	@IsInt()
	stUsuario?: number;

	@IsOptional()
	@Type(() => Date)
	@IsDate()
	dtUpdate?: Date;

	@ApiPropertyOptional({
		description: "GUID legado",
		example: "ABC-123",
	})
	@IsOptional()
	@IsString()
	guid?: string;

	@ApiPropertyOptional({
		description: "Flag cadeirante",
		example: 0,
	})
	@IsOptional()
	@IsInt()
	flCadeirante?: number;

	@ApiPropertyOptional({
		description: "Apelido",
		example: "JOAO",
	})
	@IsOptional()
	@IsString()
	nickname?: string;

	@IsOptional()
	@IsString()
	addToken?: string;

	@IsOptional()
	@Type(() => Date)
	@IsDate()
	dtToken?: Date;

	@IsOptional()
	@IsInt()
	idParentUser?: number;

	@IsOptional()
	@IsInt()
	flReceiveInCommonBoxes?: number;

	@IsOptional()
	@IsInt()
	idParentMcm?: number;

	@IsOptional()
	@Type(() => Date)
	@IsDate()
	dtAtivacao?: Date;

	@IsOptional()
	@IsInt()
	idStApp?: number;

	@ApiPropertyOptional({
		description: "UUID do usuário",
		example: "550E8400-E29B-41D4-A716-446655440000",
	})
	@IsNotEmpty()
	@IsUUID()
	uuidUsuario: string;

	@ApiPropertyOptional({
		description: "Token emergencial",
		example: "emerg123",
	})
	@IsOptional()
	@IsString()
	tokenEmergencial?: string;

	@ApiPropertyOptional({
		description: "Versão do app",
		example: "2.1.0",
	})
	@IsOptional()
	@IsString()
	appVersion?: string;

	@ApiPropertyOptional({
		description: "Notificação WhatsApp",
		example: 1,
	})
	@IsOptional()
	@IsInt()
	notifyWpp?: number;

	@IsOptional()
	@IsInt()
	updatePsw?: number;

	@IsOptional()
	@IsString()
	complemento?: string;

	@IsOptional()
	@IsInt()
	idRest?: number;

	@IsOptional()
	@IsInt()
	idUsuarioRest?: number;

	@IsOptional()
	@Type(() => Date)
	@IsDate()
	dtLog?: Date;

	@IsOptional()
	@IsInt()
	managementnodejs?: number;

	@IsOptional()
	@IsInt()
	syncNodeJs?: number;

	@ApiProperty({
		description: "Lista de grupos Modulocker",
		type: [ModulockerGrupoInsertDTO],
	})
	@IsNotEmpty()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ModulockerGrupoInsertDTO)
	modulocker: ModulockerGrupoInsertDTO[];
}