
import { HvacControl } from '@/components/hvac-control';
import { runZabbixFetchData } from '../actions';

export default async function HVACPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    return (
        <HvacControl data={zabbixData?.hvacStatus} />
    );
}
