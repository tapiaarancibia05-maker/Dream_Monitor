
import { UPSStatus } from '@/components/ups-status';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { runZabbixFetchData } from '../actions';

export default async function UPSStatusPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    return (
        <ProtectedLayout>
            <UPSStatus data={zabbixData?.upsStatus} />
        </ProtectedLayout>
    );
}
