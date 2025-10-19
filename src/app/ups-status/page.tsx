
import { UPSStatus } from '@/components/ups-status';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { runZabbixFetchData } from '../actions';

export default async function UPSStatusPage() {
    const { data: zabbixData } = await runZabbixFetchData({
    hostname: 'DREAM_MONITOR',
    includeHistory: true
  });
    return (
        <ProtectedLayout>
            <UPSStatus data={zabbixData?.upsStatus || { batteryLevel: 0, load: 0, isOnline: false, voltage: 0, runtime: 0 }} />
        </ProtectedLayout>
    );
}
