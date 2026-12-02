import { SetMetadata, applyDecorators, UseGuards } from '@nestjs/common';
import { UserProfileGuard } from './user-profile.guard';
import { AccountTypesNames } from 'src/components/ec010.types.modulocker.com.br/account/account-types.enum';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

// Chaves para metadados
export const USER_PROFILES_KEY = 'userProfiles';
export const USER_PROFILES_MESSAGE_KEY = 'userProfilesMessage';

// Interface para as opções do decorator
interface UserHasProfileOptions {
  profiles: AccountTypesNames[];
  message?: string;
}

/**
 * Decorator para verificar se o usuário possui um dos perfis permitidos
 * 
 * @param options - Opções contendo os perfis permitidos e mensagem de erro
 * 
 * @example
 * // Uso básico com um perfil
 * @Get('backoffice-only')
 * @UserHasProfile({ profiles: [AccountTypesNames.backoffice] })
 * getBackofficeData() {
 *   return { message: 'Dados apenas para backoffice' };
 * }
 * 
 * @example
 * // Uso com múltiplos perfis e mensagem customizada
 * @Post('manager-action')
 * @UserHasProfile({ 
 *   profiles: [AccountTypesNames.condomanager, AccountTypesNames.gvmanager], 
 *   message: "Acesso restrito aos gerentes" 
 * })
 * performManagerAction() {
 *   return { message: 'Ação executada' };
 * }
 * 
 * @example
 * // Uso com perfis de proprietários
 * @Get('owner-data')
 * @UserHasProfile({ 
 *   profiles: [AccountTypesNames.gvowner],
 *   message: "Apenas proprietários podem acessar estes dados"
 * })
 * getOwnerData() {
 *   return { message: 'Dados do proprietário' };
 * }
 */
export const UserHasProfile = (options: UserHasProfileOptions) => {
  const { profiles, message = 'Sem permissão para acessar este recurso' } = options;

  return applyDecorators(
    SetMetadata(USER_PROFILES_KEY, profiles),
    SetMetadata(USER_PROFILES_MESSAGE_KEY, message),
    UseGuards(JwtAuthGuard, UserProfileGuard)
  );
};

/**
 * Decorators de conveniência para perfis específicos
 */

/**
 * Decorator para recursos exclusivos do backoffice
 */
export const BackofficeOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.backoffice], 
    message: message || 'Acesso restrito ao backoffice' 
});

/**
 * Decorator para recursos de moradores de condomínio
 */
export const CondoResidentOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.condoresident], 
    message: message || 'Acesso restrito a moradores de condomínio' 
});

/**
 * Decorator para recursos de gerentes de condomínio
 */
export const CondoManagerOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.condomanager], 
    message: message || 'Acesso restrito a gerentes de condomínio' 
 });

/**
 * Decorator para recursos de proprietários (GV Owner)
 */
export const GvOwnerOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.gvowner], 
    message: message || 'Acesso restrito a proprietários' 
});

/**
 * Decorator para recursos de gerentes (GV Manager)
 */
export const GvManagerOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.gvmanager], 
    message: message || 'Acesso restrito a gerentes' 
});

/**
 * Decorator para recursos de gestão de condomínio (manager + backoffice)
 */
export const CondoManagementOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.condomanager, AccountTypesNames.backoffice], 
    message: message || 'Acesso restrito à gestão de condomínio' 
});

/**
 * Decorator para recursos de proprietários e gerentes
 */
export const OwnerAndManagerOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.gvowner, AccountTypesNames.gvmanager], 
    message: message || 'Acesso restrito a proprietários e gerentes' 
});

/**
 * Decorator para todos os tipos de gerentes
 */
export const AllManagersOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.condomanager, AccountTypesNames.gvmanager], 
    message: message || 'Acesso restrito a gerentes' 
});

/**
 * Decorator para backoffice e todos os gerentes
 */
export const BackofficeAndManagersOnly = (message?: string) => 
  UserHasProfile({ 
    profiles: [AccountTypesNames.backoffice, AccountTypesNames.condomanager, AccountTypesNames.gvmanager], 
    message: message || 'Acesso restrito ao backoffice e gerentes' 
});