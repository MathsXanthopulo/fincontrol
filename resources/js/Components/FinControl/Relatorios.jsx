import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import { Transition } from '@headlessui/react';

export default function Relatorios() {
    const [contasPagas, setContasPagas] = useState([]);
    const [gastosMensais, setGastosMensais] = useState([]);
    const [projecao, setProjecao] = useState(null);
    const [gastosPorCategoria, setGastosPorCategoria] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    
    const [filtros, setFiltros] = useState({
        data: '',
        mes: '',
        valor_min: '',
        valor_max: '',
        categoria: 'todas',
        ordenacao: 'data_vencimento',
        direcao: 'desc'
    });

    useEffect(() => {
        fetchCategorias();
        fetchContasPagas();
        fetchGastosMensais();
        fetchProjecao();
        fetchGastosPorCategoria();
    }, []);

    useEffect(() => {
        fetchContasPagas();
        fetchGastosPorCategoria();
    }, [filtros]);

    const fetchCategorias = async () => {
        try {
            const response = await axios.get('/api/contas/categorias');
            setCategorias(response.data);
        } catch (err) {
            console.error('Erro ao carregar categorias:', err);
        }
    };

    const fetchContasPagas = async () => {
        try {
            setLoading(true);
            const params = {};
            
            if (filtros.data) params.data = filtros.data;
            if (filtros.mes) params.mes = filtros.mes;
            if (filtros.valor_min) params.valor_min = filtros.valor_min;
            if (filtros.valor_max) params.valor_max = filtros.valor_max;
            if (filtros.categoria !== 'todas') params.categoria = filtros.categoria;
            params.ordenacao = filtros.ordenacao;
            params.direcao = filtros.direcao;

            const response = await axios.get('/api/relatorios/contas-pagas', { params });
            setContasPagas(response.data);
        } catch (err) {
            setError('Erro ao carregar contas pagas');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchGastosMensais = async () => {
        try {
            const response = await axios.get('/api/relatorios/gastos-mensais');
            setGastosMensais(response.data);
        } catch (err) {
            console.error('Erro ao carregar gastos mensais:', err);
        }
    };

    const fetchProjecao = async () => {
        try {
            const response = await axios.get('/api/relatorios/projecao-mes-atual');
            setProjecao(response.data);
        } catch (err) {
            console.error('Erro ao carregar projeção:', err);
        }
    };

    const fetchGastosPorCategoria = async () => {
        try {
            const params = {};
            if (filtros.mes) params.mes = filtros.mes;
            const response = await axios.get('/api/relatorios/gastos-categoria', { params });
            setGastosPorCategoria(response.data);
        } catch (err) {
            console.error('Erro ao carregar gastos por categoria:', err);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const limparFiltros = () => {
        setFiltros({
            data: '',
            mes: '',
            valor_min: '',
            valor_max: '',
            categoria: 'todas',
            ordenacao: 'data_vencimento',
            direcao: 'desc'
        });
    };

    const totalContasPagas = contasPagas.reduce((sum, conta) => sum + parseFloat(conta.valor), 0);

    if (loading && contasPagas.length === 0) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Relatórios de Gastos</h2>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                    {showFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
                </button>
            </div>

            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card Gasto Atual */}
                <div className="bg-white overflow-hidden shadow rounded-lg border border-blue-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Gasto Atual ({projecao?.mes_atual || 'Mês Atual'})
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {projecao?.gasto_atual.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                                    </dd>
                                    <dd className="text-sm text-gray-500">
                                        {projecao?.dia_atual || 0}/{projecao?.dias_no_mes || 30} dias
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Card Projeção */}
                <div className="bg-white overflow-hidden shadow rounded-lg border border-green-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Projeção do Mês
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {projecao?.projecao_mes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                                    </dd>
                                    {projecao?.diferenca_media !== undefined && (
                                        <dd className={`text-sm ${projecao.diferenca_media >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                                            {projecao.diferenca_media >= 0 ? '+' : ''}R$ {projecao.diferenca_media.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            {' vs média'}
                                        </dd>
                                    )}
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Card Total Filtrado */}
                <div className="bg-white overflow-hidden shadow rounded-lg border border-purple-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Total Contas Pagas
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {totalContasPagas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </dd>
                                    <dd className="text-sm text-gray-500">
                                        {contasPagas.length} {contasPagas.length === 1 ? 'conta' : 'contas'}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <Transition
                show={showFilters}
                enter="transition ease-out duration-300"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-200"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Filtros</h3>
                        <button
                            onClick={limparFiltros}
                            className="text-sm text-gray-600 hover:text-gray-900"
                        >
                            Limpar Filtros
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <InputLabel htmlFor="filter_data" value="Data Específica" />
                            <TextInput
                                id="filter_data"
                                type="date"
                                name="data"
                                className="mt-1 block w-full"
                                value={filtros.data}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_mes" value="Mês" />
                            <TextInput
                                id="filter_mes"
                                type="month"
                                name="mes"
                                className="mt-1 block w-full"
                                value={filtros.mes}
                                onChange={handleFilterChange}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_categoria" value="Categoria" />
                            <select
                                id="filter_categoria"
                                name="categoria"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={filtros.categoria}
                                onChange={handleFilterChange}
                            >
                                <option value="todas">Todas as Categorias</option>
                                {categorias.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_ordenacao" value="Ordenar por" />
                            <select
                                id="filter_ordenacao"
                                name="ordenacao"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={filtros.ordenacao}
                                onChange={handleFilterChange}
                            >
                                <option value="data_vencimento">Data de Vencimento</option>
                                <option value="valor">Valor</option>
                                <option value="descricao">Descrição</option>
                                <option value="categoria">Categoria</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_valor_min" value="Valor Mínimo" />
                            <TextInput
                                id="filter_valor_min"
                                type="number"
                                step="0.01"
                                name="valor_min"
                                className="mt-1 block w-full"
                                value={filtros.valor_min}
                                onChange={handleFilterChange}
                                placeholder="0.00"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_valor_max" value="Valor Máximo" />
                            <TextInput
                                id="filter_valor_max"
                                type="number"
                                step="0.01"
                                name="valor_max"
                                className="mt-1 block w-full"
                                value={filtros.valor_max}
                                onChange={handleFilterChange}
                                placeholder="0.00"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="filter_direcao" value="Direção" />
                            <select
                                id="filter_direcao"
                                name="direcao"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={filtros.direcao}
                                onChange={handleFilterChange}
                            >
                                <option value="desc">Maior para Menor</option>
                                <option value="asc">Menor para Maior</option>
                            </select>
                        </div>
                    </div>
                </div>
            </Transition>

            {/* Gastos Mensais */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Gastos dos Últimos 12 Meses</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Mês
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total Gasto
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {gastosMensais.length === 0 ? (
                                <tr>
                                    <td colSpan="2" className="px-6 py-4 text-center text-gray-500">
                                        Nenhum gasto registrado nos últimos 12 meses
                                    </td>
                                </tr>
                            ) : (
                                gastosMensais.map((gasto, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {gasto.mes_nome}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            R$ {gasto.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Gastos por Categoria */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Gastos por Categoria {filtros.mes && `(${filtros.mes})`}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gastosPorCategoria.length === 0 ? (
                        <div className="col-span-full text-center text-gray-500">
                            Nenhum gasto por categoria neste período
                        </div>
                    ) : (
                        gastosPorCategoria.map((item, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                                <h4 className="font-medium text-gray-900">{item.categoria}</h4>
                                <p className="text-2xl font-bold text-blue-600 mt-2">
                                    R$ {item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {item.quantidade} {item.quantidade === 1 ? 'conta' : 'contas'}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Lista de Contas Pagas */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Contas Pagas ({contasPagas.length})
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {contasPagas.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-500">
                            Nenhuma conta paga encontrada com os filtros aplicados
                        </div>
                    ) : (
                        contasPagas.map((conta) => (
                            <div key={conta.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2">
                                            <div className="flex-shrink-0 w-3 h-3 rounded-full bg-green-500"></div>
                                            <p className="text-lg font-semibold text-gray-900">
                                                {conta.descricao}
                                            </p>
                                            {conta.categoria && (
                                                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                                    {conta.categoria}
                                                </span>
                                            )}
                                        </div>
                                        {conta.empresa_pessoa && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                <span className="font-medium">Para:</span> {conta.empresa_pessoa}
                                            </p>
                                        )}
                                        <p className="text-sm text-gray-500 mt-1">
                                            Vencimento: {new Date(conta.data_vencimento).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xl font-bold text-gray-900">
                                            R$ {parseFloat(conta.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

