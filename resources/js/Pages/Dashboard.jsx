import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlDashboard from '@/Components/FinControl/Dashboard';
import { Head } from '@inertiajs/react';

export default function Dashboard() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlDashboard />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
