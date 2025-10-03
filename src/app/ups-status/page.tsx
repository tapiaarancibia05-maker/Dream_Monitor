
import { UPSStatus } from '@/components/ups-status';
import { runZabbixFetchData } from '../actions';

export default async function UPSStatusPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    return (
        <UPSStatus data={zabbixData?.upsStatus} />
    );
}
