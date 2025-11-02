import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import DangerButton from '@/Components/DangerButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Contas() {
    const [contas, setContas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingConta, setEditingConta] = useState(null);
    const [showFiltros, setShowFiltros] = useState(false);
    const [filtros, setFiltros] = useState({
        status: 'todos',
        categoria: 'todas',
        empresa_pessoa: '',
        tipo_conta: 'todos',
        data_inicio: '',
        data_fim: '',
        ordenacao: 'data_vencimento',
        direcao: 'asc'
    });
    const [formData, setFormData] = useState({
        descricao: '',
        empresa_pessoa: '',
        valor: '',
        data_vencimento: '',
        status: 'em_aberto',
        eh_parcelada: false,
        total_parcelas: '',
        categoria: '',
        observacoes: ''
    });
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        console.log('Componente Contas carregado');
        fetchContas();
        fetchCategorias();
    }, []);

    const fetchContas = async () => {
        try {
            console.log('Iniciando busca de contas com filtros:', filtros);
            const response = await axios.get('/api/contas/filtrar', { params: filtros });
            console.log('Resposta recebida:', response.data);
            setContas(response.data);
        } catch (err) {
            console.error('Erro detalhado ao carregar contas:', err);
            console.error('Status:', err.response?.status);
            console.error('Data:', err.response?.data);
            setError('Erro ao carregar contas: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const fetchCategorias = async () => {
        try {
            const response = await axios.get('/api/contas/categorias');
            setCategorias(response.data);
        } catch (err) {
            console.error('Erro ao carregar categorias:', err);
        }
    };

    const handleFiltroChange = (campo, valor) => {
        setFiltros(prev => ({ ...prev, [campo]: valor }));
    };

    const aplicarFiltros = () => {
        setLoading(true);
        fetchContas();
    };

    const limparFiltros = () => {
        setFiltros({
            status: 'todos',
            categoria: 'todas',
            empresa_pessoa: '',
            tipo_conta: 'todos',
            data_inicio: '',
            data_fim: '',
            ordenacao: 'data_vencimento',
            direcao: 'asc'
        });
        setLoading(true);
        setTimeout(() => {
            fetchContas();
        }, 100);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormErrors({});

        try {
            const dadosParaEnvio = {
                ...formData,
                total_parcelas: formData.eh_parcelada ? parseInt(formData.total_parcelas) : null
            };

            if (editingConta) {
                await axios.put(`/api/contas/${editingConta.id}`, dadosParaEnvio);
            } else {
                await axios.post('/api/contas', dadosParaEnvio);
            }
            
            resetForm();
            fetchContas();
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrors(err.response.data.errors);
            } else {
                setError('Erro ao salvar conta');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            descricao: '',
            empresa_pessoa: '',
            valor: '',
            data_vencimento: '',
            status: 'em_aberto',
            eh_parcelada: false,
            total_parcelas: '',
            categoria: '',
            observacoes: ''
        });
        setShowForm(false);
        setEditingConta(null);
        setFormErrors({});
    };

    const handleEdit = (conta) => {
        setEditingConta(conta);
        setFormData({
            descricao: conta.descricao,
            empresa_pessoa: conta.empresa_pessoa || '',
            valor: conta.valor.toString(),
            data_vencimento: conta.data_vencimento,
            status: conta.status,
            eh_parcelada: conta.eh_parcelada,
            total_parcelas: conta.total_parcelas?.toString() || '',
            categoria: conta.categoria || '',
            observacoes: conta.observacoes || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (contaId) => {
        if (window.confirm('Tem certeza que deseja excluir esta conta?')) {
            try {
                await axios.delete(`/api/contas/${contaId}`);
                fetchContas();
            } catch (err) {
                setError('Erro ao excluir conta');
            }
        }
    };

    const marcarComoPaga = async (contaId) => {
        try {
            await axios.patch(`/api/contas/${contaId}/marcar-paga`);
            fetchContas();
        } catch (err) {
            setError('Erro ao marcar conta como paga');
        }
    };

    if (loading) {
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

            {/* Header com Botões */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Contas</h2>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setShowFiltros(!showFiltros)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
                        </svg>
                        Filtros
                    </button>
                    <PrimaryButton onClick={() => setShowForm(true)}>
                        Nova Conta
                    </PrimaryButton>
                </div>
            </div>

            {/* Filtros */}
            {showFiltros && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Filtros</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <InputLabel value="Status" />
                            <select
                                value={filtros.status}
                                onChange={(e) => handleFiltroChange('status', e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="todos">Todos</option>
                                <option value="em_aberto">Em Aberto</option>
                                <option value="pago">Pago</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Categoria" />
                            <select
                                value={filtros.categoria}
                                onChange={(e) => handleFiltroChange('categoria', e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="todas">Todas</option>
                                {categorias.map(categoria => (
                                    <option key={categoria} value={categoria}>{categoria}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Tipo de Conta" />
                            <select
                                value={filtros.tipo_conta}
                                onChange={(e) => handleFiltroChange('tipo_conta', e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="todos">Todos</option>
                                <option value="avista">À Vista</option>
                                <option value="parceladas">Parceladas</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Empresa/Pessoa" />
                            <TextInput
                                type="text"
                                className="mt-1 block w-full"
                                value={filtros.empresa_pessoa}
                                onChange={(e) => handleFiltroChange('empresa_pessoa', e.target.value)}
                                placeholder="Digite para buscar..."
                            />
                        </div>

                        <div>
                            <InputLabel value="Data Início" />
                            <TextInput
                                type="date"
                                className="mt-1 block w-full"
                                value={filtros.data_inicio}
                                onChange={(e) => handleFiltroChange('data_inicio', e.target.value)}
                            />
                        </div>

                        <div>
                            <InputLabel value="Data Fim" />
                            <TextInput
                                type="date"
                                className="mt-1 block w-full"
                                value={filtros.data_fim}
                                onChange={(e) => handleFiltroChange('data_fim', e.target.value)}
                            />
                        </div>

                        <div>
                            <InputLabel value="Ordenar por" />
                            <select
                                value={filtros.ordenacao}
                                onChange={(e) => handleFiltroChange('ordenacao', e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="data_vencimento">Data de Vencimento</option>
                                <option value="valor">Valor</option>
                                <option value="descricao">Descrição</option>
                                <option value="empresa_pessoa">Empresa/Pessoa</option>
                                <option value="categoria">Categoria</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Direção" />
                            <select
                                value={filtros.direcao}
                                onChange={(e) => handleFiltroChange('direcao', e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="asc">Crescente</option>
                                <option value="desc">Decrescente</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex space-x-4 mt-4">
                        <PrimaryButton onClick={aplicarFiltros}>
                            Aplicar Filtros
                        </PrimaryButton>
                        <button
                            onClick={limparFiltros}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Limpar Filtros
                        </button>
                    </div>
                </div>
            )}

            {/* Formulário */}
            {showForm && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingConta ? 'Editar Conta' : 'Nova Conta'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="descricao" value="Descrição da Conta" />
                                <TextInput
                                    id="descricao"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.descricao}
                                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                    placeholder="Ex: Aluguel, Energia Elétrica"
                                    required
                                />
                                <InputError message={formErrors.descricao} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="empresa_pessoa" value="Empresa/Pessoa" />
                                <TextInput
                                    id="empresa_pessoa"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.empresa_pessoa}
                                    onChange={(e) => setFormData({ ...formData, empresa_pessoa: e.target.value })}
                                    placeholder="Ex: Copel, João Silva"
                                />
                                <InputError message={formErrors.empresa_pessoa} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="valor" value="Valor" />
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
                                <InputLabel htmlFor="data_vencimento" value="Data de Vencimento" />
                                <TextInput
                                    id="data_vencimento"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={formData.data_vencimento}
                                    onChange={(e) => setFormData({ ...formData, data_vencimento: e.target.value })}
                                    required
                                />
                                <InputError message={formErrors.data_vencimento} className="mt-2" />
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
                                <InputLabel htmlFor="status" value="Status" />
                                <select
                                    id="status"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option value="em_aberto">Em Aberto</option>
                                    <option value="pago">Pago</option>
                                </select>
                                <InputError message={formErrors.status} className="mt-2" />
                            </div>
                        </div>

                        {/* Seção de Parcelas */}
                        <div className="border-t pt-4">
                            <div className="flex items-center mb-4">
                                <input
                                    type="checkbox"
                                    id="eh_parcelada"
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                    checked={formData.eh_parcelada}
                                    onChange={(e) => setFormData({ ...formData, eh_parcelada: e.target.checked })}
                                />
                                <InputLabel htmlFor="eh_parcelada" value="Esta conta é parcelada" className="ml-2" />
                            </div>

                            {formData.eh_parcelada && (
                                <div>
                                    <InputLabel htmlFor="total_parcelas" value="Número de Parcelas" />
                                    <TextInput
                                        id="total_parcelas"
                                        type="number"
                                        min="2"
                                        max="60"
                                        className="mt-1 block w-full"
                                        value={formData.total_parcelas}
                                        onChange={(e) => setFormData({ ...formData, total_parcelas: e.target.value })}
                                        placeholder="Ex: 12"
                                    />
                                    <p className="mt-1 text-sm text-gray-500">
                                        O valor será dividido automaticamente entre as parcelas
                                    </p>
                                    <InputError message={formErrors.total_parcelas} className="mt-2" />
                                </div>
                            )}
                        </div>

                        <div>
                            <InputLabel htmlFor="observacoes" value="Observações" />
                            <textarea
                                id="observacoes"
                                rows={3}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={formData.observacoes}
                                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                                placeholder="Observações adicionais..."
                            />
                            <InputError message={formErrors.observacoes} className="mt-2" />
                        </div>

                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                {editingConta ? 'Atualizar' : 'Salvar'}
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de Contas */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Contas ({contas.length})
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {contas.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-500">
                            Nenhuma conta encontrada com os filtros aplicados
                        </div>
                    ) : (
                        contas.map((conta) => (
                            <div key={conta.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className={`w-3 h-3 rounded-full ${
                                                    conta.status === 'pago' ? 'bg-green-500' : 'bg-red-500'
                                                }`}></div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="flex items-center space-x-2">
                                                    <p className="text-lg font-semibold text-gray-900">
                                                        {conta.descricao}
                                                    </p>
                                                    {conta.eh_parcelada && (
                                                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                                            {conta.parcela_atual}/{conta.total_parcelas}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                                    {conta.empresa_pessoa && (
                                                        <span>📋 {conta.empresa_pessoa}</span>
                                                    )}
                                                    <span>📅 {new Date(conta.data_vencimento).toLocaleDateString('pt-BR')}</span>
                                                    {conta.categoria && (
                                                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                                            {conta.categoria}
                                                        </span>
                                                    )}
                                                </div>
                                                {conta.observacoes && (
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        💬 {conta.observacoes}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-6">
                                        <span className="text-2xl font-bold text-gray-900">
                                            R$ {conta.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                        <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                                            conta.status === 'pago' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {conta.status === 'pago' ? 'Pago' : 'Em Aberto'}
                                        </span>
                                        <div className="flex space-x-2">
                                            {conta.status === 'em_aberto' && (
                                                <button
                                                    onClick={() => marcarComoPaga(conta.id)}
                                                    className="text-green-600 hover:text-green-900 text-sm font-medium"
                                                >
                                                    Marcar como Paga
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleEdit(conta)}
                                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(conta.id)}
                                                className="text-red-600 hover:text-red-900 text-sm font-medium"
                                            >
                                                Excluir
                                            </button>
                                        </div>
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