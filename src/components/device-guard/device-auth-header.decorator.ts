import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const DeviceHeader = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        // Retorna o valor do header 'device'
        return request.headers['device'];
    },
);
