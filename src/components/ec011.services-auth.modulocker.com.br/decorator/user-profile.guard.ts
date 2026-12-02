import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IAuthUser } from '../interfaces/IAuthUser.interface';
import { USER_PROFILES_KEY, USER_PROFILES_MESSAGE_KEY } from './has-profile.decorator';
import { AccountTypes, AccountTypesNames } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';

@Injectable()
export class UserProfileGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * Converte o valor numérico do AccountTypes para o nome correspondente
   */
  private getAccountTypeName(accountType: number): AccountTypesNames | null {
    switch (accountType) {
      case AccountTypes.backoffice:
        return AccountTypesNames.backoffice;
      case AccountTypes.condoresident:
        return AccountTypesNames.condoresident;
      case AccountTypes.condomanager:
        return AccountTypesNames.condomanager;
      case AccountTypes.gvowner:
        return AccountTypesNames.gvowner;
      case AccountTypes.gvmanager:
        return AccountTypesNames.gvmanager;
      case AccountTypes.voltstationManager:
        return AccountTypesNames.voltstationManager;
      default:
        return null;
    }
  }

  canActivate(context: ExecutionContext): boolean {
    // Obtém os perfis permitidos dos metadados
    const requiredProfiles = this.reflector.getAllAndOverride<AccountTypesNames[]>(
      USER_PROFILES_KEY,
      [context.getHandler(), context.getClass()]
    );

    // Debug: verifica se os perfis estão sendo obtidos
    // console.log('Required profiles:', requiredProfiles);

    // Se não há perfis definidos, permite acesso
    if (!requiredProfiles || requiredProfiles.length === 0) {
      return true;
    }

    // Obtém a mensagem de erro personalizada
    const errorMessage = this.reflector.getAllAndOverride<string>(
      USER_PROFILES_MESSAGE_KEY,
      [context.getHandler(), context.getClass()]
    ) || 'Sem permissão para acessar este recurso';

    // Obtém o usuário da requisição
    const request = context.switchToHttp().getRequest();
    const user: IAuthUser = request.user;

    // Verifica se o usuário existe
    if (!user) {
      throw new HttpException('Usuário não autenticado', HttpStatus.UNAUTHORIZED);
    }

    // Verifica se o usuário tem accountType
    if (user.accountType === undefined || user.accountType === null) {
      throw new HttpException('Tipo de conta não definido', HttpStatus.FORBIDDEN);
    }

    // Converte o accountType numérico para o nome correspondente
    const userAccountTypeName = this.getAccountTypeName(user.accountType);

    // Debug: mostra o tipo de conta do usuário
    // console.log('User account type (numeric):', user.accountType);
    // console.log('User account type (name):', userAccountTypeName);

    if (!userAccountTypeName) {
      throw new HttpException('Tipo de conta inválido', HttpStatus.FORBIDDEN);
    }

    // Verifica se o perfil do usuário está na lista de perfis permitidos
    const hasRequiredProfile = requiredProfiles.includes(userAccountTypeName);

    //console.log('Has required profile:', hasRequiredProfile);

    if (!hasRequiredProfile) {
      throw new HttpException(errorMessage, HttpStatus.FORBIDDEN);
    }

    return true;
  }
}