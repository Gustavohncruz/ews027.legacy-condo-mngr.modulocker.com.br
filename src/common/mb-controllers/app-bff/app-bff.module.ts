import { Module } from "@nestjs/common";
import { BusAppBffController } from "./app-bff.controller";
import { AppBffServiceModule } from "src/common/services/delphi/app-bff/app-bff.module";

@Module({
    imports: [AppBffServiceModule],
    controllers: [BusAppBffController],
})
export class BusAppBffControllerModule {}
