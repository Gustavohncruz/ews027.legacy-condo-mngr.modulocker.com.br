import { DataSource } from 'typeorm';
import { seed } from './ews027-mssql-harness';

/**
 * Dado sintético do legado para a **T22** — a senha de retirada
 * (`MLTRANSACAO.PSW`) chegando decifrada no item da página de encomendas.
 *
 * **Fixture própria, como a da T21a.** As suítes do T1 e do T21a têm asserções
 * de lista exata sobre `idTransacao`; acrescentar transação lá reprovaria teste
 * existente, o que a regra global proíbe. Aqui é um `MLINSTALL` próprio.
 *
 * ## Os criptogramas são **sintéticos**, e isso é deliberado
 *
 * `PSW_CIFRADA_*` são a saída de `encryptString` sobre senhas inventadas. **Não
 * há dado de QA aqui, por decisão de 2026‑08‑07:** senha de retirada é
 * credencial, e o legado de QA tem 9.322 transações pendentes — um par
 * criptograma/texto‑claro real no histórico do Git seria credencial publicada,
 * ao lado de uma chave que já está hardcoded neste mesmo repositório.
 *
 * ### O que substitui a prova contra o Delphi
 *
 * Um `encrypt`/`decrypt` errados **de forma simétrica** passam num roundtrip.
 * Duas defesas cobrem isso sem dado real:
 *
 * 1. **Asserções estruturais** (no spec): o criptograma tem de ocupar
 *    `ceil((len + 1) / 16) * 16` bytes, que é o que pega o erro de padding —
 *    exatamente o modo de falha que um roundtrip esconde.
 * 2. **Validação única fora do repositório**, no molde do protocolo §5.4: a
 *    decifra foi conferida contra criptograma real do Delphi em 2026‑08‑07,
 *    **21/21 verdes**, e o veredito está declarado no PR. O dado não entra aqui.
 *
 * Medido na mesma leitura de QA: as 9.324 transações têm `LEN(PSW) = 24`, ou
 * seja **um** bloco AES — todo texto claro tem no máximo 15 caracteres, e os
 * observados são os 6 dígitos da senha de retirada.
 */

export const CONDO_PSW_UUID = '55555555-5555-4555-8555-555555555555';
export const CONDO_PSW_ID = 501;

export const MCM_PSW = 'MCM-PSW-01';
export const RESIDENT_PSW_ID = 5001;

/** Senha sintética, cifrada por `encryptString` — decifra para `424242` */
export const PSW_CIFRADA_A = 'sDa5TX5b7Npa9BatOEhRaw==';
export const PSW_CLARA_A = '424242';

/** Senha sintética, cifrada por `encryptString` — decifra para `135791` */
export const PSW_CIFRADA_B = 'ydvgeG7WxFABBa4CbuoFdg==';
export const PSW_CLARA_B = '135791';

/** Pendente com senha legada legível — o caso que a task existe para resolver */
export const TRANSACAO_COM_PSW = 900001;
/** Finalizada, também com senha legada — o campo não depende do status */
export const TRANSACAO_COM_PSW_FINALIZADA = 900002;
/** `PSW` nula: o legado permite, e o item tem de chegar **sem** o campo */
export const TRANSACAO_SEM_PSW = 900003;
/**
 * `PSW` que não é criptograma desta cifra.
 *
 * Não é caso acadêmico: é o modo de falha que **não pode derrubar a página**.
 * O tamanho não é múltiplo de 16 depois do base64, então `decryptString`
 * devolve `null` e a encomenda segue pelo caminho de sempre.
 */
export const TRANSACAO_PSW_CORROMPIDA = 900004;
export const PSW_CORROMPIDA = 'nao-e-base64-valido!!';

export async function seedDeliveryPsw(dataSource: DataSource): Promise<void> {
    await seed(dataSource, async (insert) => {

        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 0, NOME: 'AGUARDANDO_RETIRADA' });
        await insert('MLSTTRANSACAO', { IDSTTRANSACAO: 5, NOME: 'FINALIZADA' });

        await insert('MLTAMANHOBOX', { IDTAMANHOBOX: 1, DESCRICAO: 'G', ALTURA: 45, LARGURA: 45, PROFUNDIDADE: 45, IDMLTIPOBOX: 1 });
        await insert('MLTEMPLATEBOX', { IDTEMPLATEBOX: 1, DSTEMPLATEBOX: 'MOD1-116', SKUTEMPLATEBOX: '123A' });

        await insert('MLOPERACAO', { IDMLOPERACAO: 1, DSOPERACAO: 'ENTREGA CONDOMINIO' });
        await insert('MLSTMODELONEGOCIO', { IDSTMODELONEGOCIO: 0, NOME: 'ATIVO' });
        await insert('MLMODELONEGOCIO', { IDMODELONEGOCIO: 1, IDMLOPERACAO: 1, DSMODELONEGOCIO: 'CONDOMINIO', BOXEXCLUSIVO: 1, STMODELONEGOCIO: 0 });

        await insert('MLENDERECO', { IDENDERECO: 500, LOGRADOURO: 'RUA DA SENHA LEGADA', NUMERO: '22', BAIRRO: 'CENTRO', CEP: '01001000' });

        await insert('MLINSTALL', {
            IDINSTALL: CONDO_PSW_ID, IDSITE: 'SITE-PSW', UUIDINSTALL: CONDO_PSW_UUID,
            DSINSTALL: 'CONDOMINIO SENHA LEGADA', IDINTEGRADOR: 1, IDOWNER: null,
        });

        await insert('MLMCM', {
            IDMCM: 501, SNMCM: MCM_PSW, DSMCM: 'RECEPCAO', STMCM: 1,
            IDINSTALL: CONDO_PSW_ID, IDENDERECO: 500,
            UUIDMCM: 'DDDDDDD5-0000-4000-8000-000000000501',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
            CAHTAVALIDITYMIN: 1440, APROVACAOAUTOMATICA: 1, FLBLOCKCADEIRANTE: 0, ENABLEOFFLINEPICKUP: 1,
            ISBROKER_MODULOCKER: 1, TECNOLOGIACOMUNICACAO: 2, VERSAOTABLET: '5.1.0', ETIQUETAMCM: 'ETQ-PSW-01',
            MANAGEMENTNODEJS: 0, ISUPGRADED: 0,
        });

        await insert('MLMODULE', { IDMODULE: 501, IDMCM: 501, NRORDER: 1, DSMODULE: 'MODULO PSW', SNMODULE: 'MOD-PSW-01', IDTEMPLATEBOX: 1, STMLMODULE: 1 });

        await insert('MLUNIDADELOGICA', {
            IDUNIDADELOGICA: 501, IDMODULE: 501, IDMODELONEGOCIO: 1, DSUNIDADE: 'RECEPCAO',
            STUNIDADELOGICA: 0, UUIDUNIDADELOGICA: 'EEEEEEE5-0000-4000-8000-000000000501',
            DHATIVACAO: new Date('2024-01-10T12:00:00Z'),
        });

        await insert('MLBOX', {
            IDBOX: 501, IDUNIDADELOGICA: 501, NUMERO: 1, TAG: 12,
            IDTAMANHOBOX: 1, IDPARAMETRO: 1,
            LINHA: 1, COLUNA: 1, SITUACAO: 0, CHANNEL: 0, DRIVERBOX: 1,
        });

        await insert('MLUSUARIO', {
            IDUSUARIO: RESIDENT_PSW_ID, NMUSUARIO: 'MORADOR PSW', TELEFONE: '11999995001',
            UUIDUSUARIO: 'CCCCCCC5-0000-4000-8000-000000005001', GUID: 'guid-5001', TOKEN: 'fcm-5001',
            APPVERSION: '2.4.0', SYSTEMOP: 'android', FLCADEIRANTE: 0, FLRECEIVEINCOMMONBOXES: 1,
        });

        const transacoes: { id: number; uuid: string; status: number; psw: string | null }[] = [
            { id: TRANSACAO_COM_PSW, uuid: '99999991-0000-4000-8000-000000000001', status: 0, psw: PSW_CIFRADA_A },
            { id: TRANSACAO_COM_PSW_FINALIZADA, uuid: '99999992-0000-4000-8000-000000000002', status: 5, psw: PSW_CIFRADA_B },
            { id: TRANSACAO_SEM_PSW, uuid: '99999993-0000-4000-8000-000000000003', status: 0, psw: null },
            { id: TRANSACAO_PSW_CORROMPIDA, uuid: '99999994-0000-4000-8000-000000000004', status: 0, psw: PSW_CORROMPIDA },
        ];

        let idLocacao = 501;

        for (const transacao of transacoes) {

            await insert('MLTRANSACAO', {
                IDTRANSACAO: transacao.id, IDUSUARIODEST: RESIDENT_PSW_ID,
                UUIDTRANSACAO: transacao.uuid,
                DHTRANSACAO: new Date('2026-08-05T14:00:00Z'), DHVALIDITY: new Date('2026-08-07T14:00:00Z'),
                STTRANSACAO: transacao.status, DTSTTRANSACAO: new Date('2026-08-06T18:30:00Z'),
                ENTREGADOR: null, DELIVERYMODE: null, OBS: null,
                PSW: transacao.psw,
            });

            await insert('MLLOCACAO', {
                IDLOCACAO: idLocacao++, IDTRANSACAO: transacao.id, IDMCM: 501, IDBOX: 501,
                DHINICIO: new Date('2026-08-05T14:00:00Z'),
            });
        }
    });
}
