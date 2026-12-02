import { Injectable } from '@nestjs/common';
import { IntegratorUserInsertDto } from 'src/common/controllers/integrator/types/integrator-user-insert.dto';
import { ISearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-mcm-search.interface';
import { IntegratorUserUpdateDto } from 'src/common/controllers/integrator/types/integrator-user-update.dto';
import { IUserSearchPayload } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-user-search.interface';
import { IntegradorUserToMcmDto } from 'src/common/controllers/integrator/types/integrator-user-mcm.dto';
import { IntegradorUpdateUserToMcmDto } from 'src/common/controllers/integrator/types/integrator-update-user-mcm.dto';
import { ITransactionIntegracao, ITransactionIntegracaoOffSet } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-search-qtd-transaction.interface';
import { IIntegracaoTransactionRenew } from 'src/components/ec010.types.modulocker.com.br/ews027/delphi/integrator/integrator-transaction-renew.interface';
import { TransactionPendingDto } from 'src/common/controllers/integrator/types/integrator-transaction-pending.dto';
import { IntegratorUpdateDto } from 'src/common/controllers/integrator/types/integrator-update.dto';
import { IntegratorCoreService } from './integrator-core.service';
import { IntegratorUserService } from './integrator-user.service';
import { IntegratorUserMcmService } from './integrator-user-mcm.service';
import { IntegratorMcmService } from './integrator-mcm.service';
import { IntegratorTransactionService } from './integrator-transaction.service';

@Injectable()
export class IntegratorService {
  constructor(
    private readonly coreService: IntegratorCoreService,
    private readonly userService: IntegratorUserService,
    private readonly userMcmService: IntegratorUserMcmService,
    private readonly mcmService: IntegratorMcmService,
    private readonly transactionService: IntegratorTransactionService,
  ) {}

  // --- Integrador ---
  IntegratorUpdate(payload: IntegratorUpdateDto[]) {
    return this.coreService.IntegratorUpdate(payload);
  }

  IntegratorDelete(uuidIntegrador: string) {
    return this.coreService.IntegratorDelete(uuidIntegrador);
  }

  // --- Usuários ---
  IntegratorUserInsert(payload: IntegratorUserInsertDto) {
    return this.userService.IntegratorUserInsert(payload);
  }

  IntegratorUserUpdate(payload: IntegratorUserUpdateDto) {
    return this.userService.IntegratorUserUpdate(payload);
  }

  IntegratorUserDelete(uuid: string) {
    return this.userService.IntegratorUserDelete(uuid);
  }

  IntegratorUserQTD(payload: ISearchPayload) {
    return this.userService.IntegratorUserQTD(payload);
  }

  IntegratorUserSearch(payload: IUserSearchPayload) {
    return this.userService.IntegratorUserSearch(payload);
  }

  // --- Vínculo Usuário <-> MCM ---
  IntegratorAddUserToMCM(payload: IntegradorUserToMcmDto) {
    return this.userMcmService.IntegratorAddUserToMCM(payload);
  }

  IntegratorUpdateUserToMCM(payload: IntegradorUpdateUserToMcmDto) {
    return this.userMcmService.IntegratorUpdateUserToMCM(payload);
  }

  IntegratorUserToMcmDelete(uuidUsuarioMCM: string) {
    return this.userMcmService.IntegratorUserToMcmDelete(uuidUsuarioMCM);
  }

  // --- MCM ---
  IntegratorMCMSearch(payload: ISearchPayload) {
    return this.mcmService.IntegratorMCMSearch(payload);
  }

  IntegratorGetStatus(uuidMcm: string) {
    return this.mcmService.IntegratorGetStatus(uuidMcm);
  }

  // --- Transações ---
  IntegratorTransactionQTD(payload: ITransactionIntegracao) {
    return this.transactionService.IntegratorTransactionQTD(payload);
  }

  IntegradorTransactions(payload: ITransactionIntegracaoOffSet) {
    return this.transactionService.IntegradorTransactions(payload);
  }

  IntegradorTransactionRenew(payload: IIntegracaoTransactionRenew) {
    return this.transactionService.IntegradorTransactionRenew(payload);
  }

  IntegratorTransactionPending(payload: TransactionPendingDto) {
    return this.transactionService.IntegratorTransactionPending(payload);
  }

  IntegratorTransactionDelete(payload: TransactionPendingDto) {
    return this.transactionService.IntegratorTransactionDelete(payload);
  }
}
