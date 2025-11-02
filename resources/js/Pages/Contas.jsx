import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlContas from '@/Components/FinControl/Contas';
import { Head } from '@inertiajs/react';

export default function Contas() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Contas
                </h2>
            }
        >
            <Head title="Contas" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlContas />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
