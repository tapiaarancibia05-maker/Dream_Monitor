
import { AccessLogs } from '@/components/access-logs';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { runZabbixFetchData } from '../actions';

export default async function AccessLogPage() {
    const { data: zabbixData } = await runZabbixFetchData({});
    return (
        <ProtectedLayout>
            <AccessLogs data={zabbixData?.accessLogs ?? []} />
        </ProtectedLayout>
    );
}
