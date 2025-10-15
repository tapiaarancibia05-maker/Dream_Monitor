
import { RouterManagement } from '@/components/router-management';
import { ProtectedLayout } from '@/components/ProtectedLayout';

export default function NetworkPage() {
    return (
        <ProtectedLayout>
            <RouterManagement />
        </ProtectedLayout>
    );
}
