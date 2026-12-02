import { IAuthUser } from '../interfaces/IAuthUser.interface';
export declare const User: (...dataOrPipes: (import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | keyof IAuthUser)[]) => ParameterDecorator;
export declare const UserId: (...dataOrPipes: unknown[]) => ParameterDecorator;
export declare const AccountId: (...dataOrPipes: unknown[]) => ParameterDecorator;
