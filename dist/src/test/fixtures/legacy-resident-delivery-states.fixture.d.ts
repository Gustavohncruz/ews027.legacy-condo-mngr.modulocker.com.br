import { DataSource } from 'typeorm';
export declare const CONDO_ESTADOS_ID = 601;
export declare const RESIDENT_ESTADOS_ID = 6001;
export declare const transacaoNoEstado: (estado: number) => number;
export declare const TODOS_OS_ESTADOS: number[];
export declare function seedResidentDeliveryStates(dataSource: DataSource): Promise<void>;
