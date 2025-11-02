import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlRelatorios from '@/Components/FinControl/Relatorios';
import { Head } from '@inertiajs/react';

export default function Relatorios() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Relatórios
                </h2>
            }
        >
            <Head title="Relatórios" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlRelatorios />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

