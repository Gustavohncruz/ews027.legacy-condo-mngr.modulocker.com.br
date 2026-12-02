import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ListLegacyModulockerRequestDTO, MLegacyCondoInfo } from "src/components/ec010.types.modulocker.com.br/legacy-modulocker/legacy-modulocker.interface";
import { FilterData } from "src/components/ec018.query-filter.modulocker.com.br/core/filter-extractor.decorator";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { QueryFormaterInterface } from "src/components/ec010.types.modulocker.com.br/condo-admin/query-result.interface";
import { In, Repository } from "typeorm";
import { MlMcm } from "src/common/models/delphi/MlMcm/MlMcm.entity";

@Injectable()
export class ModulockerService extends ListAndCountService<MlMcm> {

    protected entityClass: any;

    constructor(
        @InjectRepository(MlMcm)
        private readonly mlMcmRepo: Repository<MlMcm>
    ) {
        super();
        this.repository = mlMcmRepo;
        this.entityClass = MlMcm;
        this.relations = [

        ]
    }

    /**
     * @brief faz a validação dos filtros
     * @param filter 
     * @returns 
     */
    private validaFilter(filter: FilterData): FilterData {
        if (filter === undefined) {
            filter = {
                where: {},
                skip: 0,
                take: 100,
                ordenation: {}
            };

        } else {
            if (filter?.where === undefined) filter.where = {}
            if (filter?.ordenation === undefined) filter.ordenation = {};
            if (filter?.take === undefined) filter.take = 100;
            if (filter?.skip === undefined) filter.skip = 0;
        }

        return filter;
    }

    /**
     * @brief consulta os modulockers do sistema
     * @param filter 
     * @returns 
     */
    async list(filter: FilterData): Promise<QueryFormaterInterface> {

        filter = this.validaFilter(filter);

        let modulockers = await this.mlMcmRepo.find({
            where: filter.where,
            take: filter.take,
            skip: filter.skip,
            order: filter.ordenation,
            relations: [
                'condo',
                'endereco.cidade.uf'
            ]
        });

        return {
            info: {
                total: await this.count(filter),
                size: modulockers?.length ?? 0,
                offset: filter?.skip ?? 0,
                limit: filter?.take ?? 0,
            },
            data: modulockers
        }
    }

    /**
     * @brief faz a contagem
     * @param filter 
     * @returns 
     */
    async count(filter: FilterData): Promise<number> {

        filter = this.validaFilter(filter);

        return await this.mlMcmRepo.count({
            where: filter.where,
            skip: filter.skip,
            take: filter.take,
            order: filter.ordenation,
        })
    }


    /**
     * @brief pesquisa o modulocker pelo serial number
     * @param serialNumber 
     * @returns 
     */
    async findBySerialNumber(serialNumber: string): Promise<MlMcm> {

        if(serialNumber === null || serialNumber === undefined || serialNumber.length ===0)
            throw new Error('É obrigatório informar o número de série');

        let modulocker: MlMcm = await this.mlMcmRepo.findOne({
            where: {
                snMcm: serialNumber
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })

        if (!modulocker)
            throw new Error('Não existe modulocker com o serialnumber informado ' + serialNumber);

        modulocker.descriptionMcm = `${modulocker.condo?.description}: ${modulocker.descriptionMcm}`;

        delete modulocker.condo;

        return modulocker;
    }

    async findByCondoId(condoId: string): Promise<MlMcm[]> {
        let modulockers: MlMcm[] = await this.mlMcmRepo.find({
            where: {
                condo: { id: condoId }
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })
        return modulockers;
    }

    /**
     * @brief retorna os modulocker pela lista de serial number
     * @param serialNumber 
     * @returns 
     */
    async listBySerialNumbers(dto: ListLegacyModulockerRequestDTO): Promise<MlMcm[]> {

        let modulockers: MlMcm[] = await this.mlMcmRepo.find({
            where: {
                snMcm: In(dto.serialNumbers)
            },
            relations: [
                'endereco.cidade.uf',
                'condo'
            ]
        })

        if (!modulockers)
            throw new Error('Falha ao buscar Modulockers');

        Logger.debug('Modulockers -> ' + JSON.stringify(modulockers, undefined, 2));

        return modulockers;
    }

    /**
     * @brief atualiza as propriedades do Modulocker no contexto da aplicação condomínios
     */
    async updateModulockerCondoInfo(data: MLegacyCondoInfo): Promise<MlMcm> {

        if (data === undefined || data === null) throw new Error('Parametros inválidos');

        const modulocker = await this.repository.findOne({
            where: {
                uuidMcm: data.id,
            }
        });

        if (modulocker === undefined || modulocker === null) throw new Error('Modulocker inválido')

        try {

            if (data?.description) modulocker.descriptionMcm = data.description;
            if (data?.observation) modulocker.observation = data.observation;
            if (data?.enableOfflinePickup) modulocker.enableOfflinePickup = data.enableOfflinePickup;
            if (data?.validityMinutes) modulocker.validityMinutes = data.validityMinutes;
            if (data?.isBrokerModulocker) modulocker.isBrokerModulocker = data.isBrokerModulocker;

            return await this.mlMcmRepo.save(modulocker, { reload: true, })

        } catch (error) {
            const translated = MssqlErrorTranslator.translate(error);
            throw new Error(translated.message);
        }
    }
}