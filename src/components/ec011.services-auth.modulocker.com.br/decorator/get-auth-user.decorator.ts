import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAuthUser } from '../interfaces/IAuthUser.interface';

/**
 * Decorator para extrair o usuário autenticado da requisição
 * 
 * @example
 * // Uso básico - retorna o usuário completo
 * @Get('profile')
 * getProfile(@User() user: IAuthUser) {
 *   return user;
 * }
 * 
 * @example
 * // Uso com propriedade específica
 * @Get('my-data')
 * getMyData(@User('id') userId: string) {
 *   return { userId };
 * }
 * 
 * @example
 * // Uso com múltiplas propriedades
 * @Post('create')
 * create(@User('id') userId: string, @User('accountId') accountId: string) {
 *   return { userId, accountId };
 * }
 */
export const User = createParamDecorator(
  (data: keyof IAuthUser | undefined, ctx: ExecutionContext): IAuthUser | any => {
    const request = ctx.switchToHttp().getRequest();
    const user: IAuthUser = request.user;

    if (!user) {
      throw new Error('Usuário não encontrado na requisição. Verifique se o JwtAuthGuard está sendo usado.');
    }

    // Se uma propriedade específica foi solicitada, retorna apenas ela
    if (data) {
      return user[data];
    }

    // Retorna o usuário completo
    return user;
  },
);

/**
 * Decorator alternativo para casos onde você quer apenas o ID do usuário
 * 
 * @example
 * @Get('my-orders')
 * getMyOrders(@UserId() userId: string) {
 *   return this.ordersService.findByUserId(userId);
 * }
 */
export const UserId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const user: IAuthUser = request.user;

    if (!user || !user.id) {
      throw new Error('ID do usuário não encontrado na requisição.');
    }

    return user.id;
  },
);

/**
 * Decorator para extrair o ID da conta atual
 * 
 * @example
 * @Get('account-data')
 * getAccountData(@AccountId() accountId: string) {
 *   return this.accountService.findById(accountId);
 * }
 */
export const AccountId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const user: IAuthUser = request.user;

    if (!user || !user.accountId) {
      throw new Error('ID da conta não encontrado na requisição.');
    }

    return user.accountId;
  },
);