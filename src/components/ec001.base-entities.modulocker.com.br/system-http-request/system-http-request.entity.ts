// import { AfterInsert, Column, Entity } from "typeorm";
// import { SystemBaseEntity } from "../../ec010.types.modulocker.com.br/baseEntity/baseEntity.entity";
// import { SystemHttpLogMethods } from "src/components/ec010.types.modulocker.com.br/system-http-request/system-http-request.interface";
// import { TablesNames } from "src/common/constants/tables.names";

// @Entity({
//     name: TablesNames.tbl_http_log
// })
// export class SystemHttpRequestModel extends SystemBaseEntity {

//     public getClass(): string {

//         return TablesNames.tbl_http_log; 
//     }

//     @Column({
//         type: 'varchar',
//         length: 200
//     })
//     url: string;

//     @Column({
//         type: 'json'
//     })
//     headers: any[];

//     @Column({
//         type: 'json',
//         nullable: true
//     })
//     payload: any;

//     @Column({
//         type: 'json',
//         nullable: true,
//     })
//     reply: any;

//     @Column({
//         type: 'smallint'
//     })
//     resCode: number;

//     @Column({
//         type: 'enum',
//         enum: SystemHttpLogMethods
//     })
//     method: SystemHttpLogMethods;

//     @Column({
//         type: 'varchar',
//         length: 30
//     })
//     client: string;


//     @AfterInsert()
//     private deleteOldLogs() {

//         this.deleteOldEntries()
//     }

//     serialize() {

//         return {
//             id: this.id,
//             method: SystemHttpLogMethods[this.method],
//             url: this.url,
//             payload: this.payload,
//             resCode: this.resCode,
//             reply: this.reply,
//             headers: this.headers,
//             client: this.client,
//             createdAt: this.createdAt,
//         }
//     }
// }
