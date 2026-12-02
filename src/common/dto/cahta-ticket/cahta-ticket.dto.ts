import {
  IsString,
  IsNotEmpty,
  IsHexadecimal,
  IsInt,
  Min,
  Max,
  IsArray,
  ValidateNested,
  IsISO8601,
  ArrayMinSize,
  IsJSON,
  IsBase64,
  IsOptional
} from 'class-validator';
import { Type } from 'class-transformer';

export class DailyRestrictionDto {
  @IsString()
  @IsNotEmpty()
  dayOfWeek: string;

  @IsString()
  @IsNotEmpty()
  timeStart: string;

  @IsString()
  @IsNotEmpty()
  timeEnd: string;
}

export class GenerateTicketDto {
  @IsString()
  @IsNotEmpty()
  connID: string;

  @IsHexadecimal()
  @IsNotEmpty()
  deviceSeed: string;

  @IsHexadecimal()
  @IsNotEmpty()
  ticketUid: string;

  @IsHexadecimal()
  @IsNotEmpty()
  deviceId: string;

  @IsHexadecimal()
  @IsNotEmpty()
  userUid: string;

  @IsHexadecimal()
  @IsOptional()
  magic?: string;

  @IsHexadecimal()
  @IsNotEmpty()
  secretMask: string;

  @IsHexadecimal()
  @IsNotEmpty()
  appSeed: string;

  @IsInt()
  @Min(0)
  @Max(255)
  accessCount: number;

  @IsInt()
  @Min(0)
  @Max(255)
  passwordTimeout: number;

  @IsInt()
  @Min(0)
  @Max(255)
  passwordTryCount: number;

  @IsISO8601()
  datetimeStart: string;

  @IsISO8601()
  datetimeEnd: string;

  @IsArray()
  @ArrayMinSize(7)
  @ValidateNested({ each: true })
  @Type(() => DailyRestrictionDto)
  dailyRestriction: DailyRestrictionDto[];

  @IsInt()
  sessionTime: number;

  @IsHexadecimal()
  @IsNotEmpty()
  phoneUid: string;

  @IsHexadecimal()
  @IsNotEmpty()
  doItAddress: string;

  @IsHexadecimal()
  @IsNotEmpty()
  doItType: string;

  @IsString()
  @IsNotEmpty()
  doItContent: string;

  @IsInt()
  ack: number;

  @IsInt()
  seq: number;

  @IsInt()
  @Min(-24)
  @Max(24)
  timeZone: number;

  @IsString()
  @IsOptional()
  pwdHash?: string;
}

export class DecodeTicketDto {
  @IsString()
  @IsNotEmpty()
  connID: string;

  @IsHexadecimal()
  @IsNotEmpty()
  deviceSeed: string;

  @IsBase64()
  @IsNotEmpty()
  ticket: string;
}