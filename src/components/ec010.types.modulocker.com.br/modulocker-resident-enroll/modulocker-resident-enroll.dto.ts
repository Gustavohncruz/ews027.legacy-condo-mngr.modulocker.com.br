import { IsNotEmpty, IsString, Validate, ValidateIf } from "class-validator";
import { MlResidentEnrollCheck } from "./modulocker-resident-enroll.interface";

export class MlResidentEnrollDTO implements MlResidentEnrollCheck {

    @ValidateIf(o => (o.code===undefined))
    @IsNotEmpty()
    @IsString()
    qrcode?: string;

    @ValidateIf(o => (o.qrcode===undefined))
    @IsNotEmpty()
    @IsString()
    code?: string;
}