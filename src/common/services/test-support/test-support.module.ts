import { Module } from "@nestjs/common";
import { TestSupportCodeStore } from "./test-support-code.store";
import { TestSupportService } from "./test-support.service";

@Module({
    providers: [TestSupportService, TestSupportCodeStore],
    exports: [TestSupportService, TestSupportCodeStore],
})
export class TestSupportServiceModule {}
