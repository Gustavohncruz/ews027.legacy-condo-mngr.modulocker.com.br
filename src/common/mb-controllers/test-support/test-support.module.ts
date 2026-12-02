import { Module } from "@nestjs/common";
import { TestSupportServiceModule } from "src/common/services/test-support/test-support.module";
import { TestSupportRecipientModule } from "src/common/services/test-support/test-support-recipient.module";
import { BusTestSupportController } from "./test-support.controller";

@Module({
    imports: [TestSupportServiceModule, TestSupportRecipientModule],
    controllers: [BusTestSupportController],
})
export class BusTestSupportControllerModule {}
