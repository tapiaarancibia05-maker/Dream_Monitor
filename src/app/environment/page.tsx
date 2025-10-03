import { EnvironmentMonitor } from '@/components/environment-monitor';
import { runZabbixFetchData } from '../actions';

export default async function EnvironmentPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    const environmentData = zabbixData?.environmentData ?? [];
    return (
        <EnvironmentMonitor data={environmentData} />
    );
}
