"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ADMIN_TICKET_ALL_DAY_LONG = exports.ADMIN_TICKET_SESSION_TIME = exports.ADMIN_TICKET_ACCESS_COUNT = exports.ADMIN_TICKET_MANAGER_PROFILE = exports.ADMIN_TICKET_DOIT_ADDRESS = exports.CAHTA_QRCODE_CONN_ID = exports.ADMIN_TICKET_DEVICE = exports.AdminTicketValidityKey = exports.AdminTicketLabel = exports.AdminTicketCommand = void 0;
class AdminTicketCommand {
}
exports.AdminTicketCommand = AdminTicketCommand;
AdminTicketCommand.OPEN_COLUMN = '60';
AdminTicketCommand.DELIVERY = '61';
AdminTicketCommand.EMERGENCY_BOX = '65';
AdminTicketCommand.MANAGER_OPEN = '66';
AdminTicketCommand.COLLECT = '67';
AdminTicketCommand.EMERGENCY_TRANSACTION = '0';
AdminTicketCommand.ADMIN_MENU = '70';
AdminTicketCommand.ADMIN_COLLECT = '71';
AdminTicketCommand.ADMIN_APPEND = '72';
AdminTicketCommand.ADMIN_BOX_RESOLVE = '73';
AdminTicketCommand.INSPECTION_OPEN = '74';
class AdminTicketLabel {
}
exports.AdminTicketLabel = AdminTicketLabel;
AdminTicketLabel.MANAGER_OPEN = 'ABERTURA SINDICO';
AdminTicketLabel.EMERGENCY_BOX = 'ABERTURA EMERGENCIAL';
AdminTicketLabel.OPEN_COLUMN = 'ABERTURA COLUNA';
class AdminTicketValidityKey {
}
exports.AdminTicketValidityKey = AdminTicketValidityKey;
AdminTicketValidityKey.MANAGER_OPEN = 'VALIDITY OPEN MENU ADMIN';
AdminTicketValidityKey.COLLECT = 'VALIDITY COLLECT';
AdminTicketValidityKey.ADD_ITEM = 'VALIDITY ADD ITEM';
AdminTicketValidityKey.BOX_RESOLVE = 'VALIDITY DOOR COMPLETE OR CANCEL OPERATION';
exports.ADMIN_TICKET_DEVICE = {
    seed: '20374aba07e3df935e0d3128c955551e',
    deviceId: '1373137313',
    userUid: '13f1d90753',
    secretMask: '0900',
    appSeed: '4E5570465541746A3464787344617334',
    phoneUid: '3D37C7996B66',
};
exports.CAHTA_QRCODE_CONN_ID = 'bc:dd:c2:d1:b8:ae';
exports.ADMIN_TICKET_DOIT_ADDRESS = '01';
exports.ADMIN_TICKET_MANAGER_PROFILE = 2;
exports.ADMIN_TICKET_ACCESS_COUNT = 1;
exports.ADMIN_TICKET_SESSION_TIME = 0;
exports.ADMIN_TICKET_ALL_DAY_LONG = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
].map((dayOfWeek) => ({ dayOfWeek, timeStart: '00:00', timeEnd: '23:59' }));
//# sourceMappingURL=admin-ticket.constants.js.map