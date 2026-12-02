import { FrontendCadUserService } from 'src/common/services/delphi/user/frontend-cad-user.service';
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from './type/frontend-cad-user.dto';
export declare class FrontendCadUserController {
    private readonly usuariosService;
    constructor(usuariosService: FrontendCadUserService);
    findAll(query: FilterUsuarioDto): Promise<{
        data: any;
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    listMcmsAtivos(): Promise<any>;
    getComplementosConfigMcm(idMcm: number): Promise<any>;
    listStatusUsuario(): Promise<any>;
    findOne(id: number): Promise<any>;
    create(dto: CreateUsuarioDto): Promise<any>;
    update(id: number, dto: UpdateUsuarioDto): Promise<any>;
}
