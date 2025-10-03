
import { AccessLogs } from '@/components/access-logs';
import { runZabbixFetchData } from '../actions';

export default async function AccessLogPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    return (
        <AccessLogs data={zabbixData?.accessLogs ?? []} />
    );
}
