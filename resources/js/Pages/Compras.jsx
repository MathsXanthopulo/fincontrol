import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlCompras from '@/Components/FinControl/Compras';
import { Head } from '@inertiajs/react';

export default function Compras() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Compras Planejadas
                </h2>
            }
        >
            <Head title="Compras" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlCompras />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

