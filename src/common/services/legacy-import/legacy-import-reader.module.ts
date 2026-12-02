import { Module } from "@nestjs/common";
import { TransactionServiceModule } from "src/common/services/delphi/transaction/transaction.module";
import { LegacyImportReaderService } from "./legacy-import-reader.service";
import { LegacyCondoSnapshotAssembler } from "./assemblers/legacy-condo-snapshot.assembler";
import { LegacyDeliveryPageAssembler } from "./assemblers/legacy-delivery-page.assembler";
import { LegacySettingsAssembler } from "./assemblers/legacy-settings.assembler";

/**
 * Leitor do legado para a importação de condomínios (task T1).
 *
 * Só o serviço é exportado: os assemblers são a tradução interna da ACL (§4) e
 * não têm consumidor fora daqui. A `DataSource` do Delphi vem do `DatabaseModule`,
 * que é `@Global`.
 *
 * O `TransactionServiceModule` entra por causa da senha legada (T22): o
 * `LegacyDeliveryPageAssembler` chama `TransactionService.decryptString` para
 * não fazer outra cópia da `CHAVE_BOX` — que desde a T24 tem uma só, em
 * `src/common/services/delphi/crypto/chave-box.ts`.
 */
@Module({
    imports: [
        TransactionServiceModule,
    ],
    providers: [
        LegacyImportReaderService,
        LegacyCondoSnapshotAssembler,
        LegacySettingsAssembler,
        LegacyDeliveryPageAssembler,
    ],
    exports: [
        LegacyImportReaderService,
    ]
})
export class LegacyImportReaderModule {}
