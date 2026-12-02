// import { Entity, Index, Column, AfterInsert } from "typeorm";
// import { SystemBaseEntity } from "../../ec010.types.modulocker.com.br/baseEntity/baseEntity.entity";
// import { amqpRequest } from "src/components/ec010.types.modulocker.com.br/system-amqp-request/system-amqp-request.interface";
// /import { TablesNames } from "src/common/constants/tables.names";


// @Entity({
//     name: TablesNames.tbl_amqp_log
// })
// export class SystemAmqpModel extends SystemBaseEntity implements amqpRequest {

//     public getClass(): string {
//         return TablesNames.tbl_amqp_log; 
//     }

//     @Index()
//     @Column({
//         type: 'varchar',
//         length: 30,
//     })
//     exchange: string;

//     @Index()
//     @Column({
//         type : 'varchar',
//         length: 30,
//     })
//     routingKey: string;

//     @Column({
//         type: 'json'
//     })
//     payload: any;

//     @AfterInsert()
//     private async deleteOldLogs() {

//         this.deleteOldEntries()
//     }
// }
