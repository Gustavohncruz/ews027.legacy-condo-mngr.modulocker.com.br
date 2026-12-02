export interface IOrders {
  userPhone: string;
  posName: string;
  price: number;
  mlName: string;
  paymentMethod: PaymentMethodEnum;
  box: number;
  txId?: string;
  reservationCode: string;
  nsu?: string;
  tryUntil: Date;
  status: PaymentStateEnum;
  result?: any;
  ownerId: string;
  expiration: number;
}

export enum PaymentMethodEnum {
  pagbank = 0,
}

export enum PaymentMethodLabelsEnum {
  pagbank = 'Pagbank'
}

export enum PaymentStateEnum {
  waitingToCreate = 0,
  errorToCreate = 1,
  waitingPayment = 2,
  paymentExpired = 3,
  payed = 4,
}

export enum PaymentStateLabelsEnum {
  waitingToCreate = 'Aguardando criação',
  error = 'Falha no pagamento',
  waitingPayment = 'Aguardando pagamento',
  payed = 'Pago',
}