import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlSalarios from '@/Components/FinControl/Salarios';
import { Head } from '@inertiajs/react';

export default function Salarios() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Salários
                </h2>
            }
        >
            <Head title="Salários" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlSalarios />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
