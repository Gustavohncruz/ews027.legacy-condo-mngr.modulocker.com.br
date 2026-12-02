import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class DeviceGuard implements CanActivate {
  
  constructor(
    //private readonly legacyMlService: LegacyModulockerService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // const request = context.switchToHttp().getRequest();
    // const deviceHeader = request.headers['device'];

    // if (!deviceHeader) {
    //   throw new ForbiddenException('Device header is missing');
    // }

    // const device = await this.legacyMlService.checkIfExists(deviceHeader);
    // if(device === false)
    //   throw new ForbiddenException('Dispositivo sem acesso ao sistema');    

    return true;
  }
}
