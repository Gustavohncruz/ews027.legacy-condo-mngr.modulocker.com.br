import * as moment from "moment";
import { Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, DataSource, LessThanOrEqual, QueryRunner } from 'typeorm';
import * as dotenv from 'dotenv'
import { DurationInputArg2 } from "moment";
import { EntityLifeState, IBaseEntity } from "src/components/ec010.types.modulocker.com.br/baseEntity/iBaseEntity";

export enum SystemBaseSerializeTypes {
    FULL = 0,
    CUSTOM = 1
}

export abstract class SystemBaseEntity implements IBaseEntity {

    constructor() {
        dotenv.config()
    }

    private static dataSource: DataSource = undefined

    getClass(): string {
       return SystemBaseEntity.constructor.name
    }

    protected removeAccent(str: string): string {
        return str?.normalize('NFD').replace(/[\u0300-\u036f]/g, "")
    }

    @Index()
    @Column({
        type: 'uuid',
        nullable: false,
        unique: true,
        default: () => "uuid_generate_v4()" 
    })
    id: string;

    @PrimaryGeneratedColumn({
        type: 'bigint',        
    })    
    idx: number;

    @CreateDateColumn({
        type: 'timestamptz',        
    })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamptz',        
    })
    updatedAt: Date;

    @Column({
        type: 'enum',
        enum: EntityLifeState,
        nullable: false,
        default: EntityLifeState.active
    })
    state: EntityLifeState;

    serialize(type: SystemBaseSerializeTypes = SystemBaseSerializeTypes.FULL):any  {
        const copy = this;
        delete copy.idx;

        return copy
    }

    toJson() {
        return {
            id: this.id,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            state: EntityLifeState[this.state]
        }
    }

    public async deleteOldEntries() {

        const currentType = this.getClass();
        let logs = await this.getOldLogs(currentType);
        let idxes = logs.map((log) => log.idx);

        if (idxes?.length > 0)
            await SystemBaseEntity.dataSource.manager.query(
                `DELETE FROM ${currentType} WHERE idx IN (${idxes.toString()})`
            )
    }

    private async getOldLogs(currentType): Promise<any[]> {
        
        let date = moment().subtract(process.env.LOGS_VALIDITY_PERIOD, process.env.LOGS_VALIDITY_PARAMETER as DurationInputArg2).toDate()
        
        return SystemBaseEntity.dataSource.manager.find(currentType, {
            where: {
                createdAt: LessThanOrEqual(date),
            },
        })
    }

    static setDataSource(dataSource: DataSource) {
        SystemBaseEntity.dataSource = dataSource
    }
}