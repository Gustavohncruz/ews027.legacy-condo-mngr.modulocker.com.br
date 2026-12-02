import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { ListAndCountService } from "src/components/list-and-count/list-and-count.service";
import { MssqlErrorTranslator } from "src/components/list-and-count/mssql-error-translators";
import { DataSource, In, Repository } from "typeorm";
import { Modulocker } from "src/common/models/delphi/MlMcm/Modulocker.entity";
import { MlInstall } from "src/common/models/delphi/Condo/condo.entity";
import { MlOwner } from "src/common/models/delphi/MlOwner/MlOwner.entity";
import { DatabaseConnection } from "src/common/constants/database-con-names";
import { MlModule } from "src/common/models/delphi/MlModule/MlModule.entity";
import { MlUnidadeLogica } from "src/common/models/delphi/MlUnidadeLogica/MlUnidadelogica.entity";
import { MlBox } from "src/common/models/delphi/MlBox/MlBox.entity";
import { MlTemplateBoxDetail } from "src/common/models/delphi/MlTemplateBoxDetail/MlTemplateBoxDetail.entity";
import { MlOwnerUnidadeLogica } from "src/common/models/delphi/MlOwnerUnidadeLogica/MlOwnerUnidadeLogica.entity";
import { AppError } from "src/common/exceptions/appError";
import { TemplateNodeInterface } from "src/components/ec010.types.modulocker.com.br/ews027/delphi/templateNode/templateNode.interface";
import { ModuleInsertDTO } from "src/common/controllers/module/types/module-insert.dto";
import { determinarIdParametro } from "src/common/helper/box.helper";

@Injectable()
export class ModuleService extends ListAndCountService<MlModule> {

    protected entityClass: any;    
    
    constructor(
        
        @InjectRepository(MlInstall, DatabaseConnection.Legacy)
        private readonly mlInstallRepo: Repository<MlInstall>,
        @InjectRepository(MlOwner, DatabaseConnection.Legacy)
        private readonly mlOwnerRepo: Repository<MlOwner>,          
        @InjectRepository(MlTemplateBoxDetail, DatabaseConnection.Legacy)
        private readonly mlTemplateBoxDetailRepo: Repository<MlTemplateBoxDetail>,  
        
        @InjectDataSource(DatabaseConnection.Legacy)   
        private dataSource: DataSource
    ) {
        super();        
        this.entityClass = MlModule;
        this.relations = [

        ]
    }

    /**
     * @brief Insere Module
     */
    async insertModule(dto: ModuleInsertDTO): Promise<any> {
        
        return await this.dataSource.transaction(async (manager) => {
            try {               
                const mcm = await manager.findOne(Modulocker, {
                    where: {
                        snMcm: dto.snMcm,
                    }
                });

                if (mcm === undefined || mcm === null) throw new AppError('Modulocker inválido',400);

                const qtdeModulo = await manager.find(MlModule, {
                    where: {
                        idMcm: mcm.idMcm,
                    }
                });

                const installMcm = await manager.findOne(MlInstall, {
                    where: { idx: mcm.idInstall }
                });

                if (!installMcm) throw new AppError('Site inválido', 400);
             
                const blocosDeBoxes: TemplateNodeInterface[][] = [];
                let blocoAtual: TemplateNodeInterface[] = [];

                for (const box of dto.box) {
                    
                    if (box.slot === 0 && blocoAtual.length > 0) {
                        blocosDeBoxes.push(blocoAtual);
                        blocoAtual = [];
                    }
                    
                    if (box.tag === 65535){
                        box.tag = 255;
                    }

                    blocoAtual.push(box);
                }
                
                if (blocoAtual.length > 0) {
                    blocosDeBoxes.push(blocoAtual);
                }
                
                let firstIdUnidadeLogica = 0;

                interface ITemplateBoxResult {
                    IDTEMPLATEBOX: number;
                }

                const modulosCriados: any[] = [];

                for (const [index, bloco] of blocosDeBoxes.entries()) {
                    const jsonBoxParams = JSON.stringify(bloco);

                    let templateBoxResult = await manager.query(
                        `EXEC dbo.sp_BuscarTemplateBox @JsonPares = @0`, 
                        [jsonBoxParams]
                    )as ITemplateBoxResult[];

                    if (!templateBoxResult || templateBoxResult.length === 0) {
                        templateBoxResult = await manager.query(
                            `EXEC dbo.sp_InserirTemplateBox @JsonPares = @0`, 
                            [jsonBoxParams]
                        )as ITemplateBoxResult[];
                    }

                    const module = new MlModule();
                    module.idTemplateBox = templateBoxResult[0].IDTEMPLATEBOX;
                    module.idMcm = mcm.idMcm;
                    module.nrOrder = index + (qtdeModulo.length + 1);
                    module.bridgeAddr = index+ (qtdeModulo.length + 1);
                    module.bridgeUid = 0;
                    module.dsModule = 'MODULO '+(index+ (qtdeModulo.length + 1));

                    const moduleSalvo = await manager.save(module);

                    await manager.update(MlModule, moduleSalvo.idModule, {
                        snModule: moduleSalvo.idModule.toString()
                    });

                    const unidadeLogica = new MlUnidadeLogica();
                    unidadeLogica.idModule = moduleSalvo.idModule;
                    unidadeLogica.dsUnidade = mcm.dsMcm?.toUpperCase() ?? '';
                    unidadeLogica.idModeloNegocio = 1;

                    const unidadeLogicaSalvo = await manager.save(unidadeLogica);

                    modulosCriados.push({
                        dsModule: moduleSalvo.dsModule,
                        uuidUnidadeLogica: unidadeLogicaSalvo.uuidUnidadeLogica
                    });

                    const ownerUnidadeLogica = new MlOwnerUnidadeLogica();
                    ownerUnidadeLogica.idOwner = installMcm.idOwner;
                    ownerUnidadeLogica.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;

                    await manager.save(ownerUnidadeLogica);

                    if (firstIdUnidadeLogica === 0 ) { firstIdUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica; }

                    // Pareamento posicional com `bloco` logo abaixo: sem ordenar por
                    // `ORDEM`, o `tag` (incluindo o 255 do HMI) cai na geometria errada.
                    const TemplateBoxDetails = await manager.find(MlTemplateBoxDetail,{
                        where: {
                            idTemplateBox: templateBoxResult[0].IDTEMPLATEBOX,
                        },
                        order: { ordem: 'ASC' }
                    });

                    if (TemplateBoxDetails.length !== bloco.length) {
                        throw new Error(
                            `Template ${templateBoxResult[0].IDTEMPLATEBOX} tem ${TemplateBoxDetails.length} box(es) e o bloco tem ${bloco.length}`
                        );
                    }

                    const boxesParaSalvar = [];

                    for (const [count, templateDetail] of TemplateBoxDetails.entries()) {
                        // Desestruturando para evitar repetição de "bloco[count]" e "templateDetail"
                        const { isThermal, isHandi, isRegularReservable, tag } = bloco[count];
                        const { idTamanhoBox, linha, coluna, ordem, idTemplateBoxDetail } = templateDetail;

                        const boxMcm = new MlBox();                        
                        
                        boxMcm.idParametro = determinarIdParametro(isThermal, isHandi, isRegularReservable);

                        // Mapeamento das demais propriedades
                        boxMcm.idUnidadeLogica = unidadeLogicaSalvo.idUnidadeLogica;
                        boxMcm.idTamanhoBox = idTamanhoBox;
                        boxMcm.situacao = 0;                       
                        boxMcm.linha = linha;
                        boxMcm.coluna = coluna;
                        boxMcm.numero = ordem;                        
                        boxMcm.channel = 0;
                        boxMcm.idTemplateBoxDetail = idTemplateBoxDetail;                                             
                        boxMcm.tag = tag;                                  

                        boxesParaSalvar.push(boxMcm);
                    }

                    // Bulk Insert
                    if (boxesParaSalvar.length > 0) {
                        await manager.save(boxesParaSalvar);
                    }
                }  
                
                return {
                    ...dto,                    
                    uuidMcm: mcm.uuidMcm,
                    box: modulosCriados              
                };

            } catch (error) {
                
                if (error instanceof AppError) {
                    throw error;
                }

                const message = MssqlErrorTranslator.translate(error);
                throw new Error(message.message);
            }
        });
    } 

    /**
     * @brief Deleta o Modulo
     * @param uuidUnidadeLogica 
     * @returns 
     */
    
    async deleteModule(uuidUnidadeLogica: string): Promise<any> {
       
        try {
            await this.dataSource.query(
                        `EXEC dbo.sp_DeletarModulo @uuidUnidadeLogica = @0`, 
                        [uuidUnidadeLogica]
            );
        
        } catch (error) {
                
            if (error instanceof AppError) {
                throw error;
            }

            const message = MssqlErrorTranslator.translate(error);
            throw new Error(message.message);
        }
        
    }
            
}