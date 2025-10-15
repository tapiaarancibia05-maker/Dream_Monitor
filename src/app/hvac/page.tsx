
import { HvacControlDetailed } from '@/components/hvac-control-detailed';
import { ProtectedLayout } from '@/components/ProtectedLayout';

export default function HVACPage() {
    return (
        <ProtectedLayout>
            <div className="container mx-auto p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">HVAC Control</h1>
                    <p className="text-muted-foreground mt-2">
                        Monitor and control the climate system using real-time data from DREAM_MONITOR.
                    </p>
                </div>
                <HvacControlDetailed />
            </div>
        </ProtectedLayout>
    );
}
