import { IsBoolean, IsDateString, IsEnum, IsNotEmpty, IsString, IsUUID } from "class-validator";
import { EntityLifeState } from "../baseEntity/iBaseEntity";
import { IModulockerResident } from "./modulocker-resident.interface";

export class MlResidentSyncDTO implements IModulockerResident {

    @IsNotEmpty()
    @IsUUID(4)
    id: string;

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsNotEmpty()
    @IsBoolean()
    isHandi: boolean;

    @IsNotEmpty()
    @IsBoolean()
    regularWhenHandi: boolean;

    @IsNotEmpty()
    @IsUUID(4)
    condoId: string;

    @IsNotEmpty()
    @IsUUID(4)
    unitId?: string;

    @IsNotEmpty()
    @IsEnum(EntityLifeState)
    state: EntityLifeState;

    @IsNotEmpty()
    @IsDateString()
    updatedAt: Date;
}