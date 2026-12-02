
import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ComplementDefaultDTO } from "../../complementDefault/types/complementDefault.dto";
import { ComplementDefaultInsertInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/complementDefault/complementDefault-insert.interface";

export class ComplementDefaultInsertDTO implements ComplementDefaultInsertInterface {

  @ApiProperty({
    description: "Serial number do Modulocker",
    example: "SN123456789",
  })
  @IsNotEmpty()
  @IsString()
  snMcm: string;

  @ApiPropertyOptional({
    description: "Complemento Padrão utilizado no Modulocker",
    type: [ComplementDefaultDTO],
    example: [
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "1" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "2" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "3" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "4" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "5" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "6" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "7" },
      { uuidTipoComplemento: "16319AED-9CA1-4736-A5DD-EDF2C4FBDFBE", vlcomplemento: "8" },
      { uuidTipoComplemento: "21259ABD-2AA9-1830-A4EE-BAD1C5GAFDCF", vlcomplemento: "A" },
      { uuidTipoComplemento: "21259ABD-2AA9-1830-A4EE-BAD1C5GAFDCF", vlcomplemento: "B" }
    ]
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ComplementDefaultDTO)
  complementoPadrao: ComplementDefaultDTO[];
}