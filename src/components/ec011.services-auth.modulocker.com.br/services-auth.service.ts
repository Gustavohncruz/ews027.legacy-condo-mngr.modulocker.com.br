import { IPageInfo } from './interfaces/IPageInfo';
import { IAuthUser } from './interfaces/IAuthUser.interface';
import { JwtService } from '@nestjs/jwt';
import { HttpException, Injectable } from "@nestjs/common";
import { AccountTypes } from "../ec010.types.modulocker.com.br/account/account-types.enum";
import { LoginDTO } from "./login/login.dto";
import { LoginJwtPayload } from "./login/LoginJwtPayload.dto";
import * as moment from "moment";
import { MemStorageService } from 'src/common/providers/memStorage/mem-storage.service';


@Injectable()
export class ModulockerAuthService {

  private readonly redisKey = 'login';

  constructor(
    private readonly redis: MemStorageService,
    private readonly jwtService: JwtService,
  )
  {}

  /**
   * 
   * @param user 
   * @returns 
   */
  private makeRedisKey(user:string) {

    return `login:${user}`
  }

  /**
   * 
   * @param token_object 
   * @returns 
   */
  private async signToken(token_object: LoginJwtPayload): Promise<string> {
    return await this.jwtService.sign(token_object);
  }

  /**
   * 
   * @returns 
   */
  private create_jwt_expire_at(): Date {

    return moment().add(+process.env.JWT_EXPIRES * 3600, 'seconds').toDate()
  }

  /**
   * 
   * @param authorization 
   * @returns 
   */
  private extractCredential(authorization: string): { user: string, password: string } {
    const data: string[] = authorization.split(' ');
    if (data?.length !== 2)
      return;

    const type_auth: string = (data[0].toUpperCase() as string);

    if (type_auth === "BASIC") {
      let credentials = Buffer.from(data[1], 'base64').toString('ascii').split(':');
      return {
        user: credentials[0],
        password: credentials[1]
      }
    }
  }

  /**
   * 
   * @param userId 
   * @returns 
   */
  async isUserLogged(userId: string): Promise<boolean> {

    //const user = await this.userService.findById(userId);
    //return false;
    return false;
  }

  /**
   * 
   * @param user 
   * @returns 
   */
  private getPages(user:IAuthUser) {
    let userPages:IPageInfo[] = [];
    
    // user.accounts.map((account)=>{
    //   if(account.id===user.currentAccountId) {
    //     userPages =  account.pages;
    //   }
    // }); 

    return userPages;
  }

  /**
   * 
   * @param user 
   * @returns 
   */
  private getEndpoints(user:IAuthUser) {
    let userEndpoints: string[] = [];

    // user.accounts.map((account)=>{
    //   if(account.id===user.currentAccountId) {
    //     userEndpoints =  account.endpoints
    //   }
    // }); 

    return userEndpoints;
  }
}