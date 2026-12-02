import { HttpService } from '@nestjs/axios';
import { DataSource } from 'typeorm';
import { CreateUsuarioDto, FilterUsuarioDto, UpdateUsuarioDto } from 'src/common/controllers/frontend-cad-user/type/frontend-cad-user.dto';
export declare class FrontendCadUserService {
    private readonly dataSource;
    private readonly httpService;
    private readonly logger;
    constructor(dataSource: DataSource, httpService: HttpService);
    findAll(query: FilterUsuarioDto): Promise<{
        data: any;
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(idUsuario: number): Promise<any>;
    create(dto: CreateUsuarioDto): Promise<any>;
    update(idUsuario: number, dto: UpdateUsuarioDto): Promise<any>;
    private upsertVinculoMcm;
    private notificarMcms;
    listMcmsAtivos(): Promise<any>;
    getComplementosConfigMcm(idMcm: number): Promise<any>;
    listStatusUsuario(): Promise<any>;
}
