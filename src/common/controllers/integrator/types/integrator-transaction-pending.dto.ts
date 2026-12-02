import { IsString, IsNotEmpty } from 'class-validator';

export class TransactionPendingDto {
  @IsString({ message: 'O UUID da transação deve ser uma string' })
  @IsNotEmpty({ message: 'UUIDTRANSACAO é obrigatório' })
  UUIDTRANSACAO: string;
}