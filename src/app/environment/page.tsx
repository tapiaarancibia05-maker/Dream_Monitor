import { EnvironmentMonitorReal } from '@/components/environment-monitor-real';
import { ProtectedLayout } from '@/components/ProtectedLayout';

export default function EnvironmentPage() {
    return (
        <ProtectedLayout>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="mb-8">
                            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">Environment Monitor</h1>
                            <p className="text-slate-300 text-lg">
                                Monitor environmental conditions using real-time data from DREAM_MONITOR. 
                                Data shows hourly averages for the last 24 hours.
                            </p>
                        </div>
                        <div className="w-full">
                            <EnvironmentMonitorReal />
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedLayout>
    );
}
