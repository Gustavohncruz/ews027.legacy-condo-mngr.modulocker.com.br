import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

export const IS_PUBLIC_KEY = 'isPublic';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // Verifica se o endpoint é público
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Chama o método pai que irá executar a JwtStrategy
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    // Se houve erro ou não há usuário, lança exceção
    if (err || !user) {
      throw err || new UnauthorizedException('Token inválido ou expirado');
    }

    // Retorna o usuário que será anexado ao request
    return user;
  }
}

/**
 * Decorator para marcar endpoints como públicos
 * 
 * @example
 * @Get('public-endpoint')
 * @Public()
 * getPublicData() {
 *   return { message: 'Dados públicos' };
 * }
 */
import { SetMetadata } from '@nestjs/common';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);