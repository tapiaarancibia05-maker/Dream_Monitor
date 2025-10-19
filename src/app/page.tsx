
import { AccessLogs } from "@/components/access-logs";
import { EnvironmentMonitorReal } from "@/components/environment-monitor-real";
import { HvacControlReal } from "@/components/hvac-control-real";
import { RouterManagement } from "@/components/router-management";
import { UPSStatus } from "@/components/ups-status";
import { ZabbixStatus } from "@/components/zabbix-status";
import { ProtectedLayout } from "@/components/ProtectedLayout";
import { runZabbixFetchData } from "./actions";

export default async function Home() {
  let zabbixData = null;
  let zabbixError = null;
  
  try {
    const result = await runZabbixFetchData({
      hostname: 'DREAM_MONITOR',
      includeHistory: true
    });
    zabbixData = result.data;
  } catch (error) {
    console.error('Error fetching Zabbix data:', error);
    zabbixError = 'Failed to load monitoring data';
  }

  return (
    <ProtectedLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Header Section - Compact */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-cyan-600/20"></div>
              <div className="relative px-2 sm:px-4 lg:px-6 py-3 lg:py-4">
                <div className="w-full">
                  <div className="text-center mb-3 lg:mb-4">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
                      Dream Monitor
                    </h1>
                    <p className="text-slate-300 text-xs sm:text-sm lg:text-base">
                      Sistema de Monitoreo Inteligente
                    </p>
                  </div>
                  <ZabbixStatus className="mb-2 lg:mb-3" />
                  {zabbixError && (
                    <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-2 text-red-300">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="font-semibold text-sm">Connection Warning</span>
                      </div>
                      <p className="text-red-200 text-xs mt-1">{zabbixError}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Main Content - Optimized for Full Screen */}
            <div className="px-2 sm:px-4 lg:px-6 pb-2 lg:pb-4">
              <div className="w-full h-full">
                {/* Status Cards Grid - Compact Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-3 lg:mb-4">
                  <div className="transform hover:scale-105 transition-all duration-300">
                    <UPSStatus data={zabbixData?.upsStatus || { batteryLevel: 0, load: 0, isOnline: false, voltage: 0, runtime: 0 }} />
                  </div>
                  <div className="transform hover:scale-105 transition-all duration-300">
                    <RouterManagement />
                  </div>
                  <div className="transform hover:scale-105 transition-all duration-300">
                    <HvacControlReal />
                  </div>
                  <div className="transform hover:scale-105 transition-all duration-300">
                    <AccessLogs data={zabbixData?.accessLogs ?? []} />
                  </div>
                </div>

                {/* Environment Monitor - Full Width, Optimized Height */}
                <div className="transform hover:scale-[1.01] transition-all duration-300">
                  <EnvironmentMonitorReal />
                </div>
              </div>
            </div>
      </div>
    </ProtectedLayout>
  );
}
