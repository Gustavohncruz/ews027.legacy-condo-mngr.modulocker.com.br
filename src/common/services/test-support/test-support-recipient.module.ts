import { Module } from "@nestjs/common";
import { CondoAdminServiceModule } from "src/common/services/delphi/condo-admin/condo-admin.module";
import { TestSupportRecipientService } from "./test-support-recipient.service";

/** Ver `TestSupportRecipientService`: so' o controller de dev importa este modulo. */
@Module({
    imports: [CondoAdminServiceModule],
    providers: [TestSupportRecipientService],
    exports: [TestSupportRecipientService],
})
export class TestSupportRecipientModule {}
