import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import FinControlCartaoCredito from '@/Components/FinControl/CartaoCredito';
import { Head } from '@inertiajs/react';

export default function CartaoCredito() {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    FinControl - Cartão de Crédito
                </h2>
            }
        >
            <Head title="Cartão de Crédito" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <FinControlCartaoCredito />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}


