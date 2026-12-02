export interface IReversal {
  price: number;
  txId: string;
  endToEndId: string;
  transactionId: string;
  orderId: string;
  reversedAt?: Date;
  status: ReversalStateEnum;
  result?: any;
  ownerId: string;
}

export enum ReversalStateEnum {
  waitingToCreate = 0,
  errorToCreate = 1,
  waitingReversal = 2,
  reversed = 3,
}