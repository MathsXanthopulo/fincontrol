import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { Transition } from '@headlessui/react';

export default function CartaoCredito() {
    const [compras, setCompras] = useState([]);
    const [limite, setLimite] = useState(null);
    const [faturaProjetada, setFaturaProjetada] = useState(null);
    const [parcelasFuturas, setParcelasFuturas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // States para formulários
    const [showFormCompra, setShowFormCompra] = useState(false);
    const [showFormLimite, setShowFormLimite] = useState(false);
    const [editingCompra, setEditingCompra] = useState(null);
    const [mesFatura, setMesFatura] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [incluirPlanejadas, setIncluirPlanejadas] = useState(false);
    
    const [formData, setFormData] = useState({
        nome_estabelecimento: '',
        valor: '',
        data_compra: '',
        local: '',
        total_parcelas: '1',
        categoria: '',
        observacoes: ''
    });
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        fetchCompras();
        fetchLimite();
        fetchCategorias();
        fetchFaturaProjetada();
        fetchParcelasFuturas();
    }, []);

    useEffect(() => {
        fetchFaturaProjetada();
    }, [mesFatura, incluirPlanejadas]);

    const fetchCompras = async () => {
        try {
            const response = await axios.get('/api/cartao-credito');
            setCompras(response.data);
        } catch (err) {
            setError('Erro ao carregar compras');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchLimite = async () => {
        try {
            const response = await axios.get('/api/cartao-credito/limite-disponivel');
            setLimite(response.data);
        } catch (err) {
            console.error('Erro ao carregar limite:', err);
        }
    };

    const fetchCategorias = async () => {
        try {
            const response = await axios.get('/api/cartao-credito/categorias');
            setCategorias(response.data);
        } catch (err) {
            console.error('Erro ao carregar categorias:', err);
        }
    };

    const fetchFaturaProjetada = async () => {
        try {
            const response = await axios.get('/api/cartao-credito/fatura-projetada', {
                params: {
                    mes: mesFatura,
                    incluir_compras_planejadas: incluirPlanejadas
                }
            });
            setFaturaProjetada(response.data);
        } catch (err) {
            console.error('Erro ao carregar fatura projetada:', err);
        }
    };

    const fetchParcelasFuturas = async () => {
        try {
            const response = await axios.get('/api/cartao-credito/parcelas-futuras');
            setParcelasFuturas(response.data);
        } catch (err) {
            console.error('Erro ao carregar parcelas futuras:', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormErrors({});

        try {
            const dadosParaEnvio = {
                ...formData,
                total_parcelas: parseInt(formData.total_parcelas)
            };

            if (editingCompra) {
                await axios.put(`/api/cartao-credito/${editingCompra.id}`, dadosParaEnvio);
            } else {
                await axios.post('/api/cartao-credito', dadosParaEnvio);
            }
            
            resetForm();
            fetchCompras();
            fetchLimite();
            fetchFaturaProjetada();
            fetchParcelasFuturas();
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrors(err.response.data.errors);
            } else {
                setError('Erro ao salvar compra');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            nome_estabelecimento: '',
            valor: '',
            data_compra: '',
            local: '',
            total_parcelas: '1',
            categoria: '',
            observacoes: ''
        });
        setShowFormCompra(false);
        setEditingCompra(null);
        setFormErrors({});
    };

    const handleEdit = (compra) => {
        setEditingCompra(compra);
        setFormData({
            nome_estabelecimento: compra.nome_estabelecimento,
            valor: compra.valor.toString(),
            data_compra: compra.data_compra,
            local: compra.local || '',
            total_parcelas: compra.total_parcelas.toString(),
            categoria: compra.categoria || '',
            observacoes: compra.observacoes || ''
        });
        setShowFormCompra(true);
    };

    const handleDelete = async (compraId) => {
        if (window.confirm('Tem certeza que deseja excluir esta compra?')) {
            try {
                await axios.delete(`/api/cartao-credito/${compraId}`);
                fetchCompras();
                fetchLimite();
                fetchFaturaProjetada();
                fetchParcelasFuturas();
            } catch (err) {
                setError('Erro ao excluir compra');
            }
        }
    };

    const handleAtualizarLimite = async (e) => {
        e.preventDefault();
        try {
            const valor = parseFloat(e.target.limite.value);
            await axios.post('/api/cartao-credito/atualizar-limite', {
                limite_cartao_credito: valor
            });
            fetchLimite();
            setShowFormLimite(false);
            alert('Limite atualizado com sucesso!');
        } catch (err) {
            setError('Erro ao atualizar limite');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    const percentualUtilizado = limite?.percentual_utilizado || 0;
    const corPercentual = percentualUtilizado >= 80 ? 'bg-red-500' : percentualUtilizado >= 60 ? 'bg-yellow-500' : 'bg-green-500';

    return (
        <div className="space-y-6">
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Cartão de Crédito</h2>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setShowFormLimite(true)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                        ⚙️ Configurar Limite
                    </button>
                    <PrimaryButton onClick={() => setShowFormCompra(true)}>
                        Nova Compra
                    </PrimaryButton>
                </div>
            </div>

            {/* Cards de Limite */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white overflow-hidden shadow rounded-lg border border-blue-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Limite Total
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {limite?.limite_total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg border border-red-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Limite Utilizado
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {limite?.limite_utilizado.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                                    </dd>
                                    <dd className="text-sm text-gray-500">
                                        {percentualUtilizado.toFixed(1)}% utilizado
                                    </dd>
                                </dl>
                            </div>
                        </div>
                        {limite?.limite_total > 0 && (
                            <div className="mt-4">
                                <div className="bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className={`${corPercentual} h-2.5 rounded-full transition-all duration-300`}
                                        style={{ width: `${Math.min(percentualUtilizado, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg border border-green-200">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Limite Disponível
                                    </dt>
                                    <dd className="text-3xl font-extrabold text-gray-900">
                                        R$ {limite?.limite_disponivel.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Fatura Projetada */}
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Fatura Projetada</h3>
                    <div className="flex space-x-3">
                        <TextInput
                            type="month"
                            value={mesFatura}
                            onChange={(e) => setMesFatura(e.target.value)}
                            className="border-gray-300 rounded-md"
                        />
                        <label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                checked={incluirPlanejadas}
                                onChange={(e) => setIncluirPlanejadas(e.target.checked)}
                                className="rounded border-gray-300 text-indigo-600"
                            />
                            <span className="text-sm text-gray-700">Incluir compras planejadas</span>
                        </label>
                    </div>
                </div>
                
                {faturaProjetada && (
                    <div>
                        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-semibold text-gray-900">
                                    Total da Fatura ({faturaProjetada.mes}): 
                                </span>
                                <span className="text-2xl font-bold text-blue-600">
                                    R$ {faturaProjetada.total_fatura.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                                {faturaProjetada.quantidade_itens} {faturaProjetada.quantidade_itens === 1 ? 'item' : 'itens'}
                            </p>
                        </div>

                        {faturaProjetada.parcelas && faturaProjetada.parcelas.length > 0 && (
                            <div className="mb-4">
                                <h4 className="font-medium text-gray-900 mb-2">Parcelas Confirmadas:</h4>
                                <div className="space-y-2">
                                    {faturaProjetada.parcelas.map((parcela, index) => (
                                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                            <div>
                                                <span className="font-medium">{parcela.descricao}</span>
                                                <span className="ml-2 text-sm text-gray-500">
                                                    ({parcela.numero_parcela}/{parcela.total_parcelas})
                                                </span>
                                                {parcela.categoria && (
                                                    <span className="ml-2 px-2 py-1 text-xs bg-gray-200 rounded">
                                                        {parcela.categoria}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="font-semibold">R$ {parcela.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {incluirPlanejadas && faturaProjetada.compras_planejadas && faturaProjetada.compras_planejadas.length > 0 && (
                            <div>
                                <h4 className="font-medium text-gray-900 mb-2">Compras Planejadas (Simulação):</h4>
                                <div className="space-y-2">
                                    {faturaProjetada.compras_planejadas.map((compra, index) => (
                                        <div key={index} className="flex justify-between items-center p-3 bg-yellow-50 rounded border border-yellow-200">
                                            <div>
                                                <span className="font-medium">{compra.descricao}</span>
                                                {compra.parcelas > 1 && (
                                                    <span className="ml-2 text-sm text-gray-500">
                                                        (1/{compra.parcelas})
                                                    </span>
                                                )}
                                                <span className="ml-2 px-2 py-1 text-xs bg-yellow-200 rounded">
                                                    Planejada
                                                </span>
                                            </div>
                                            <span className="font-semibold">R$ {compra.valor_parcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Parcelas Futuras */}
            {parcelasFuturas.length > 0 && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Parcelas dos Próximos Meses</h3>
                    <div className="space-y-4">
                        {parcelasFuturas.map((mes, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-semibold text-gray-900">{mes.mes_nome}</h4>
                                    <span className="text-lg font-bold text-blue-600">
                                        R$ {mes.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 mb-2">
                                    {mes.quantidade_parcelas} {mes.quantidade_parcelas === 1 ? 'parcela' : 'parcelas'}
                                </p>
                                <div className="space-y-1">
                                    {mes.parcelas.map((parcela, pIndex) => (
                                        <div key={pIndex} className="flex justify-between text-sm">
                                            <span className="text-gray-600">
                                                {parcela.descricao} ({parcela.numero_parcela})
                                            </span>
                                            <span className="text-gray-900">R$ {parcela.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Formulário de Limite */}
            {showFormLimite && limite && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Configurar Limite do Cartão</h3>
                    <form onSubmit={handleAtualizarLimite} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="limite" value="Limite do Cartão de Crédito" />
                            <TextInput
                                id="limite"
                                type="number"
                                step="0.01"
                                min="0"
                                className="mt-1 block w-full"
                                defaultValue={limite.limite_total}
                                placeholder="0.00"
                                required
                            />
                        </div>
                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                Salvar
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={() => setShowFormLimite(false)}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Formulário de Compra */}
            {showFormCompra && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingCompra ? 'Editar Compra' : 'Nova Compra no Cartão'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="nome_estabelecimento" value="Nome do Estabelecimento" />
                                <TextInput
                                    id="nome_estabelecimento"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.nome_estabelecimento}
                                    onChange={(e) => setFormData({ ...formData, nome_estabelecimento: e.target.value })}
                                    placeholder="Ex: Magazine Luiza, Mercado..."
                                    required
                                />
                                <InputError message={formErrors.nome_estabelecimento} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="valor" value="Valor Total" />
                                <TextInput
                                    id="valor"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="mt-1 block w-full"
                                    value={formData.valor}
                                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                                <InputError message={formErrors.valor} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="data_compra" value="Data da Compra" />
                                <TextInput
                                    id="data_compra"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={formData.data_compra}
                                    onChange={(e) => setFormData({ ...formData, data_compra: e.target.value })}
                                    required
                                />
                                <InputError message={formErrors.data_compra} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="total_parcelas" value="Número de Parcelas" />
                                <TextInput
                                    id="total_parcelas"
                                    type="number"
                                    min="1"
                                    max="60"
                                    className="mt-1 block w-full"
                                    value={formData.total_parcelas}
                                    onChange={(e) => setFormData({ ...formData, total_parcelas: e.target.value })}
                                    placeholder="Ex: 12"
                                    required
                                />
                                <p className="mt-1 text-sm text-gray-500">
                                    Valor por parcela: R$ {formData.valor && formData.total_parcelas 
                                        ? (parseFloat(formData.valor) / parseInt(formData.total_parcelas)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                                        : '0,00'}
                                </p>
                                <InputError message={formErrors.total_parcelas} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="categoria" value="Categoria" />
                                <select
                                    id="categoria"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={formData.categoria}
                                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categorias.map(categoria => (
                                        <option key={categoria} value={categoria}>{categoria}</option>
                                    ))}
                                </select>
                                <InputError message={formErrors.categoria} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="local" value="Local/Endereço" />
                                <TextInput
                                    id="local"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.local}
                                    onChange={(e) => setFormData({ ...formData, local: e.target.value })}
                                    placeholder="Ex: Shopping Center, Rua..."
                                />
                                <InputError message={formErrors.local} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="observacoes" value="Observações" />
                            <textarea
                                id="observacoes"
                                rows={3}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={formData.observacoes}
                                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                                placeholder="Observações sobre a compra..."
                            />
                            <InputError message={formErrors.observacoes} className="mt-2" />
                        </div>

                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                {editingCompra ? 'Atualizar' : 'Salvar'}
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de Compras */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Compras Realizadas ({compras.length})
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {compras.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-500">
                            Nenhuma compra registrada ainda
                        </div>
                    ) : (
                        compras.map((compra) => (
                            <div key={compra.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2">
                                            <p className="text-lg font-semibold text-gray-900">
                                                {compra.nome_estabelecimento}
                                            </p>
                                            {compra.categoria && (
                                                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                                                    {compra.categoria}
                                                </span>
                                            )}
                                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                                                {compra.total_parcelas}x
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                                            <span>📅 {new Date(compra.data_compra).toLocaleDateString('pt-BR')}</span>
                                            {compra.local && (
                                                <span>📍 {compra.local}</span>
                                            )}
                                            {compra.observacoes && (
                                                <span className="text-gray-600">💬 {compra.observacoes}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right mr-4">
                                        <span className="text-xl font-bold text-gray-900">
                                            R$ {compra.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                        <p className="text-sm text-gray-500">
                                            R$ {compra.valor_parcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} / mês
                                        </p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleEdit(compra)}
                                            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(compra.id)}
                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                        >
                                            Excluir
                                        </button>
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


