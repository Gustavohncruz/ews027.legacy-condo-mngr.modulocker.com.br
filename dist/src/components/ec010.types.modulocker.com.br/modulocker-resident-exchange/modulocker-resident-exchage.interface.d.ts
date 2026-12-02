import { EntityLifeState } from 'src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity';
import { IModulockerSet } from '../modulocker/modulocker-set.interface';
export interface IMlResidentExchange {
    id: string;
    name: string;
    phone: string;
    modulocker: IModulockerSet;
    condoId: String;
    state: EntityLifeState;
    updatedAt: Date;
    buildingUnitId: string;
    isHandi: boolean;
    receiveOnRegularBoxes: boolean;
}
