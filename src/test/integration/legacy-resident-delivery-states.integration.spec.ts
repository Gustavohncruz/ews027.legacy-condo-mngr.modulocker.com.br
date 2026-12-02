import { AppBffDeliveryService } from 'src/common/services/delphi/app-bff/app-bff-delivery.service';
import { AppBffStatusService } from 'src/common/services/delphi/app-bff/app-bff-status.service';
import { Ews027Harness, bootstrapEws027Harness } from '../fixtures/ews027-mssql-harness';
import {
    RESIDENT_ESTADOS_ID,
    seedResidentDeliveryStates,
    transacaoNoEstado,
} from '../fixtures/legacy-resident-delivery-states.fixture';

/**
 * A home do morador (`OpenTransaction`) contra **MSSQL real**: com uma entrega
 * em cada estado de `MLSTTRANSACAO`, so `0, 4, 5, 8, 12 e 13` chegam ao app.
 */

jest.setTimeout(600_000);

describe('lista de entregas do morador · estados (integração · MSSQL)', () => {

    let harness: Ews027Harness;
    let deliveries: AppBffDeliveryService;

    beforeAll(async () => {
        harness = await bootstrapEws027Harness();
        deliveries = new AppBffDeliveryService(harness.dataSource, new AppBffStatusService(harness.dataSource));
        await seedResidentDeliveryStates(harness.dataSource);
    }, 600_000);

    afterAll(async () => {
        if (harness) await harness.stop();
    });

    it('traz so as entregas em 0, 4, 5, 8, 12 e 13', async () => {

        const lista = await deliveries.readDeliveries({
            userId: String(RESIDENT_ESTADOS_ID),
            requesterId: String(RESIDENT_ESTADOS_ID),
        } as any);

        expect(lista.map((entrega) => Number(entrega.id)).sort((a, b) => a - b))
            .toEqual([0, 4, 5, 8, 12, 13].map(transacaoNoEstado));
    });

    it('cada entrega sai com o estado que tem no banco', async () => {

        const lista = await deliveries.readDeliveries({
            userId: String(RESIDENT_ESTADOS_ID),
            requesterId: String(RESIDENT_ESTADOS_ID),
        } as any);

        expect(lista.map((entrega) => entrega.status).sort((a, b) => Number(a) - Number(b)))
            .toEqual(['0', '4', '5', '8', '12', '13']);
    });
});
