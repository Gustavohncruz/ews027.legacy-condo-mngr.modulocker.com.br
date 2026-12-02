"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SyncUserUpdateService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncUserUpdateService = exports.SYNC_USER_SERVICE = void 0;
const common_1 = require("@nestjs/common");
const user_service_1 = require("../../services/delphi/user/user.service");
const bus_resident_service_1 = require("../../../components/ec016.message.bus.modulocker.com.br/ews034/residents/bus-resident.service");
const message_bus_response_interface_1 = require("../../../components/ec016.message.bus.modulocker.com.br/message-bus-response.interface");
const ec020_syncable_modulocker_com_br_1 = require("../../../components/ec020.syncable.modulocker.com.br");
exports.SYNC_USER_SERVICE = 'sync-user-update';
let SyncUserUpdateService = SyncUserUpdateService_1 = class SyncUserUpdateService {
    constructor(userService, bus034ResidentService) {
        this.userService = userService;
        this.bus034ResidentService = bus034ResidentService;
        this.logger = new common_1.Logger(SyncUserUpdateService_1.name);
    }
    async execute(entity) {
        try {
            this.logger.debug('Starting synch update user -> ' + JSON.stringify(entity, undefined, 2));
            const resident = await this.userService.findByUuidUsuario(entity.entityId, true);
            this.logger.debug(`Syncing update user ${resident.name}`);
            const response = await this.bus034ResidentService.updateReseident(resident);
            if (!message_bus_response_interface_1.AcceptableCodes.includes(response.code)) {
                this.logger.error(`Failed to sync update user ${resident.name} : ${response.message}`);
                return false;
            }
            this.logger.debug(`Syncing update user response -> \n${JSON.stringify(response, null, 2)}`);
            return true;
        }
        catch (err) {
            this.logger.debug('Error on synch update user -> ' + JSON.stringify(err, undefined, 2));
            return false;
        }
    }
};
exports.SyncUserUpdateService = SyncUserUpdateService;
exports.SyncUserUpdateService = SyncUserUpdateService = SyncUserUpdateService_1 = __decorate([
    (0, common_1.Injectable)(),
    (0, ec020_syncable_modulocker_com_br_1.SyncableProvider)({ name: exports.SYNC_USER_SERVICE }),
    __metadata("design:paramtypes", [user_service_1.UserService,
        bus_resident_service_1.Bus034ResidentService])
], SyncUserUpdateService);
//# sourceMappingURL=sync-user-update.service.js.map