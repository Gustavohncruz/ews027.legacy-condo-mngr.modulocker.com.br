import { Type } from 'class-transformer';
import {
    IsInt,
    IsNotEmpty,
    IsString,
    Min,
    MinLength,
    Validate,
    ValidateIf,
    ValidateNested,
    ValidationArguments,
    ValidatorConstraint,
    ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'legacyInspectionSingleRecipient' })
class LegacyInspectionSingleRecipient implements ValidatorConstraintInterface {

    validate(_value: any, args: ValidationArguments): boolean {
        const dto = args.object as LegacyInspectionOpenDto;
        return (dto.userId != null) !== (dto.guest != null);
    }

    defaultMessage(): string {
        return 'informe exatamente um destinatário: userId ou guest';
    }
}

export class LegacyInspectionGuestDto {

    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsString()
    name: string;
}

/**
 * O corpo da abertura para inspeção, o mesmo do `inspection-open` do ews007
 * com um box só: o ticket do legado leva uma `tag`, e não uma lista.
 */
export class LegacyInspectionOpenDto {

    @IsNotEmpty()
    @IsString()
    serialNumber: string;

    @IsNotEmpty()
    @IsInt()
    @Min(1)
    tag: number;

    @IsNotEmpty()
    @IsInt()
    @Min(1)
    expiresIntervalHours: number;

    @ValidateIf((dto: LegacyInspectionOpenDto) => dto.userId != null || dto.guest == null)
    @Validate(LegacyInspectionSingleRecipient)
    @IsNotEmpty()
    @IsString()
    userId?: string;

    @ValidateIf((dto: LegacyInspectionOpenDto) => dto.guest != null)
    @Validate(LegacyInspectionSingleRecipient)
    @ValidateNested()
    @Type(() => LegacyInspectionGuestDto)
    guest?: LegacyInspectionGuestDto;
}

export class LegacyInspectionOpenWhatsappDto extends LegacyInspectionOpenDto {

    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    name: string;
}
