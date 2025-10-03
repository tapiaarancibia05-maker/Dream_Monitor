
import { AccessLogs } from "@/components/access-logs";
import { EnvironmentMonitor } from "@/components/environment-monitor";
import { HvacControl } from "@/components/hvac-control";
import { RouterManagement } from "@/components/router-management";
import { UPSStatus } from "@/components/ups-status";
import { runZabbixFetchData } from "./actions";

export default async function Home() {
  const { data: zabbixData } = await runZabbixFetchData({});

  return (
    <div className="grid gap-6">
      <div className="grid md:grid-cols-3 gap-6">
        <UPSStatus data={zabbixData?.upsStatus} />
        <RouterManagement />
        <HvacControl data={zabbixData?.hvacStatus} />
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <EnvironmentMonitor data={zabbixData?.environmentData ?? []} />
        <AccessLogs data={zabbixData?.accessLogs ?? []} />
      </div>
    </div>
  );
}
