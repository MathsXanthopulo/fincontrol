import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import DangerButton from '@/Components/DangerButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Salarios() {
    const [salarios, setSalarios] = useState([]);
    const [receitasExtras, setReceitasExtras] = useState([]);
    const [cartaoCredito, setCartaoCredito] = useState([]);
    const [configuracao, setConfiguracao] = useState({ economia_mensal_programada: 0 });
    const [categorias, setCategorias] = useState([]);
    const [categoriasCartao, setCategoriasCartao] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showFormReceita, setShowFormReceita] = useState(false);
    const [showFormCartao, setShowFormCartao] = useState(false);
    const [showConfig, setShowConfig] = useState(false);
    const [editingSalario, setEditingSalario] = useState(null);
    const [editingReceita, setEditingReceita] = useState(null);
    const [editingCartao, setEditingCartao] = useState(null);
    const [formData, setFormData] = useState({
        nome_pessoa: '',
        valor: ''
    });
    const [formDataReceita, setFormDataReceita] = useState({
        descricao: '',
        valor: '',
        data_recebimento: '',
        categoria: '',
        observacoes: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [formErrorsReceita, setFormErrorsReceita] = useState({});
    const [formDataCartao, setFormDataCartao] = useState({
        nome_estabelecimento: '',
        valor: '',
        data_compra: '',
        local: '',
        total_parcelas: '1',
        categoria: '',
        observacoes: ''
    });
    const [formErrorsCartao, setFormErrorsCartao] = useState({});

    useEffect(() => {
        fetchSalarios();
        fetchReceitasExtras();
        fetchCartaoCredito();
        fetchConfiguracao();
        fetchCategorias();
        fetchCategoriasCartao();
    }, []);

    const fetchSalarios = async () => {
        try {
            const response = await axios.get('/api/salarios');
            setSalarios(response.data);
        } catch (err) {
            setError('Erro ao carregar salários');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchReceitasExtras = async () => {
        try {
            const response = await axios.get('/api/receitas-extras');
            setReceitasExtras(response.data);
        } catch (err) {
            setError('Erro ao carregar receitas extras');
            console.error(err);
        }
    };

    const fetchCategorias = async () => {
        try {
            const response = await axios.get('/api/receitas-extras/categorias');
            setCategorias(response.data);
        } catch (err) {
            console.error('Erro ao carregar categorias:', err);
        }
    };

    const fetchCartaoCredito = async () => {
        try {
            const response = await axios.get('/api/cartao-credito');
            setCartaoCredito(response.data);
        } catch (err) {
            setError('Erro ao carregar compras no cartão');
            console.error(err);
        }
    };

    const fetchConfiguracao = async () => {
        try {
            const response = await axios.get('/api/configuracoes');
            setConfiguracao(response.data);
        } catch (err) {
            console.error('Erro ao carregar configuração:', err);
        }
    };

    const fetchCategoriasCartao = async () => {
        try {
            const response = await axios.get('/api/cartao-credito/categorias');
            setCategoriasCartao(response.data);
        } catch (err) {
            console.error('Erro ao carregar categorias do cartão:', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormErrors({});

        try {
            if (editingSalario) {
                await axios.put(`/api/salarios/${editingSalario.id}`, formData);
            } else {
                await axios.post('/api/salarios', formData);
            }
            
            setFormData({
                nome_pessoa: '',
                valor: ''
            });
            setShowForm(false);
            setEditingSalario(null);
            fetchSalarios();
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrors(err.response.data.errors);
            } else {
                setError('Erro ao salvar salário');
            }
        }
    };

    const handleSubmitReceita = async (e) => {
        e.preventDefault();
        setFormErrorsReceita({});

        try {
            if (editingReceita) {
                await axios.put(`/api/receitas-extras/${editingReceita.id}`, formDataReceita);
            } else {
                await axios.post('/api/receitas-extras', formDataReceita);
            }
            
            setFormDataReceita({
                descricao: '',
                valor: '',
                data_recebimento: '',
                categoria: '',
                observacoes: ''
            });
            setShowFormReceita(false);
            setEditingReceita(null);
            fetchReceitasExtras();
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrorsReceita(err.response.data.errors);
            } else {
                setError('Erro ao salvar receita extra');
            }
        }
    };

    const handleEdit = (salario) => {
        setEditingSalario(salario);
        setFormData({
            nome_pessoa: salario.nome_pessoa,
            valor: salario.valor.toString()
        });
        setShowForm(true);
    };

    const handleEditReceita = (receita) => {
        setEditingReceita(receita);
        setFormDataReceita({
            descricao: receita.descricao,
            valor: receita.valor.toString(),
            data_recebimento: receita.data_recebimento,
            categoria: receita.categoria || '',
            observacoes: receita.observacoes || ''
        });
        setShowFormReceita(true);
    };

    const handleDelete = async (salarioId) => {
        if (window.confirm('Tem certeza que deseja excluir este salário?')) {
            try {
                await axios.delete(`/api/salarios/${salarioId}`);
                fetchSalarios();
            } catch (err) {
                setError('Erro ao excluir salário');
            }
        }
    };

    const handleDeleteReceita = async (receitaId) => {
        if (window.confirm('Tem certeza que deseja excluir esta receita extra?')) {
            try {
                await axios.delete(`/api/receitas-extras/${receitaId}`);
                fetchReceitasExtras();
            } catch (err) {
                setError('Erro ao excluir receita extra');
            }
        }
    };

    const cancelForm = () => {
        setFormData({
            nome_pessoa: '',
            valor: ''
        });
        setShowForm(false);
        setEditingSalario(null);
        setFormErrors({});
    };

    const cancelFormReceita = () => {
        setFormDataReceita({
            descricao: '',
            valor: '',
            data_recebimento: '',
            categoria: '',
            observacoes: ''
        });
        setShowFormReceita(false);
        setEditingReceita(null);
        setFormErrorsReceita({});
    };

    const handleSubmitCartao = async (e) => {
        e.preventDefault();
        setFormErrorsCartao({});

        try {
            const dadosParaEnvio = {
                ...formDataCartao,
                total_parcelas: parseInt(formDataCartao.total_parcelas)
            };

            if (editingCartao) {
                await axios.put(`/api/cartao-credito/${editingCartao.id}`, dadosParaEnvio);
            } else {
                await axios.post('/api/cartao-credito', dadosParaEnvio);
            }
            
            resetFormCartao();
            fetchCartaoCredito();
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrorsCartao(err.response.data.errors);
            } else {
                setError('Erro ao salvar compra no cartão');
            }
        }
    };

    const resetFormCartao = () => {
        setFormDataCartao({
            nome_estabelecimento: '',
            valor: '',
            data_compra: '',
            local: '',
            total_parcelas: '1',
            categoria: '',
            observacoes: ''
        });
        setShowFormCartao(false);
        setEditingCartao(null);
        setFormErrorsCartao({});
    };

    const handleEditCartao = (cartao) => {
        setEditingCartao(cartao);
        setFormDataCartao({
            nome_estabelecimento: cartao.nome_estabelecimento,
            valor: cartao.valor.toString(),
            data_compra: cartao.data_compra,
            local: cartao.local || '',
            total_parcelas: cartao.total_parcelas.toString(),
            categoria: cartao.categoria || '',
            observacoes: cartao.observacoes || ''
        });
        setShowFormCartao(true);
    };

    const handleDeleteCartao = async (cartaoId) => {
        if (window.confirm('Tem certeza que deseja excluir esta compra no cartão?')) {
            try {
                await axios.delete(`/api/cartao-credito/${cartaoId}`);
                fetchCartaoCredito();
            } catch (err) {
                setError('Erro ao excluir compra no cartão');
            }
        }
    };

    const handleUpdateConfig = async (e) => {
        e.preventDefault();
        try {
            await axios.put('/api/configuracoes', {
                economia_mensal_programada: parseFloat(e.target.economia_mensal_programada.value)
            });
            fetchConfiguracao();
            setShowConfig(false);
            alert('Economia mensal programada atualizada!');
        } catch (err) {
            setError('Erro ao atualizar configuração');
        }
    };

    const totalSalarios = salarios.reduce((sum, salario) => sum + parseFloat(salario.valor), 0);
    const totalReceitasExtras = receitasExtras.reduce((sum, receita) => sum + parseFloat(receita.valor), 0);
    const totalGeral = totalSalarios + totalReceitasExtras;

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

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Salários e Receitas</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Economia Mensal Programada: R$ {configuracao.economia_mensal_programada?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                    </p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={() => setShowConfig(true)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                        ⚙️ Configurar
                    </button>
                    <PrimaryButton onClick={() => setShowFormCartao(true)}>
                        Nova Compra no Cartão
                    </PrimaryButton>
                    <PrimaryButton onClick={() => setShowFormReceita(true)}>
                        Nova Receita Extra
                    </PrimaryButton>
                    <PrimaryButton onClick={() => setShowForm(true)}>
                        Novo Salário
                    </PrimaryButton>
                </div>
            </div>

            {/* Configuração de Economia Mensal */}
            {showConfig && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Configurar Economia Mensal Programada
                    </h3>
                    <form onSubmit={handleUpdateConfig} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="economia_mensal_programada" value="Valor Mensal para Economizar" />
                            <TextInput
                                id="economia_mensal_programada"
                                type="number"
                                step="0.01"
                                min="0"
                                className="mt-1 block w-full"
                                defaultValue={configuracao.economia_mensal_programada}
                                placeholder="0.00"
                                required
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                Este valor será usado para calcular quanto você precisa economizar para compras planejadas
                            </p>
                        </div>
                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                Salvar
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={() => setShowConfig(false)}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Cards de Totais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Salários */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Total Salários
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        R$ {totalSalarios.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total Receitas Extras */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">
                                        Receitas Extras
                                    </dt>
                                    <dd className="text-2xl font-bold text-gray-900">
                                        R$ {totalReceitasExtras.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Total Geral */}
                <div className="bg-gradient-to-r from-green-500 to-blue-500 overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-md flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-white truncate opacity-90">
                                        Orçamento Bruto Total
                                    </dt>
                                    <dd className="text-2xl font-bold text-white">
                                        R$ {totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulário Salário */}
            {showForm && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingSalario ? 'Editar Salário' : 'Novo Salário'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="nome_pessoa" value="Nome da Pessoa" />
                            <TextInput
                                id="nome_pessoa"
                                type="text"
                                className="mt-1 block w-full"
                                value={formData.nome_pessoa}
                                onChange={(e) => setFormData({ ...formData, nome_pessoa: e.target.value })}
                                placeholder="Ex: Mateus, Annie"
                                required
                            />
                            <InputError message={formErrors.nome_pessoa} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="valor" value="Valor do Salário" />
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

                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                {editingSalario ? 'Atualizar' : 'Salvar'}
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={cancelForm}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Formulário Receita Extra */}
            {showFormReceita && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingReceita ? 'Editar Receita Extra' : 'Nova Receita Extra'}
                    </h3>
                    <form onSubmit={handleSubmitReceita} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="descricao" value="Descrição" />
                                <TextInput
                                    id="descricao"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formDataReceita.descricao}
                                    onChange={(e) => setFormDataReceita({ ...formDataReceita, descricao: e.target.value })}
                                    placeholder="Ex: Empréstimo de João, Sorteio..."
                                    required
                                />
                                <InputError message={formErrorsReceita.descricao} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="valor" value="Valor" />
                                <TextInput
                                    id="valor"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="mt-1 block w-full"
                                    value={formDataReceita.valor}
                                    onChange={(e) => setFormDataReceita({ ...formDataReceita, valor: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                                <InputError message={formErrorsReceita.valor} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="data_recebimento" value="Data de Recebimento" />
                                <TextInput
                                    id="data_recebimento"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={formDataReceita.data_recebimento}
                                    onChange={(e) => setFormDataReceita({ ...formDataReceita, data_recebimento: e.target.value })}
                                    required
                                />
                                <InputError message={formErrorsReceita.data_recebimento} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="categoria" value="Categoria" />
                                <select
                                    id="categoria"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={formDataReceita.categoria}
                                    onChange={(e) => setFormDataReceita({ ...formDataReceita, categoria: e.target.value })}
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categorias.map(categoria => (
                                        <option key={categoria} value={categoria}>{categoria}</option>
                                    ))}
                                </select>
                                <InputError message={formErrorsReceita.categoria} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="observacoes" value="Observações" />
                            <textarea
                                id="observacoes"
                                rows={3}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={formDataReceita.observacoes}
                                onChange={(e) => setFormDataReceita({ ...formDataReceita, observacoes: e.target.value })}
                                placeholder="Observações adicionais..."
                            />
                            <InputError message={formErrorsReceita.observacoes} className="mt-2" />
                        </div>

                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                {editingReceita ? 'Atualizar' : 'Salvar'}
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={cancelFormReceita}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de Salários */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Salários Cadastrados
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {salarios.length === 0 ? (
                        <div className="px-6 py-4 text-center text-gray-500">
                            Nenhum salário cadastrado
                        </div>
                    ) : (
                        salarios.map((salario) => (
                            <div key={salario.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {salario.nome_pessoa}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Salário mensal
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="text-xl font-bold text-gray-900">
                                            R$ {salario.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEdit(salario)}
                                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(salario.id)}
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

            {/* Lista de Receitas Extras */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Receitas Extras
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {receitasExtras.length === 0 ? (
                        <div className="px-6 py-4 text-center text-gray-500">
                            Nenhuma receita extra cadastrada
                        </div>
                    ) : (
                        receitasExtras.map((receita) => (
                            <div key={receita.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="flex items-center space-x-2">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {receita.descricao}
                                                    </p>
                                                    {receita.categoria && (
                                                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                                            {receita.categoria}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                                                    <span>📅 {new Date(receita.data_recebimento).toLocaleDateString('pt-BR')}</span>
                                                    {receita.observacoes && (
                                                        <span className="text-gray-600">💬 {receita.observacoes}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className="text-xl font-bold text-blue-600">
                                            R$ {receita.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEditReceita(receita)}
                                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDeleteReceita(receita.id)}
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

            {/* Formulário Cartão de Crédito */}
            {showFormCartao && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingCartao ? 'Editar Compra no Cartão' : 'Nova Compra no Cartão de Crédito'}
                    </h3>
                    <form onSubmit={handleSubmitCartao} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="nome_estabelecimento" value="Nome do Estabelecimento" />
                                <TextInput
                                    id="nome_estabelecimento"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formDataCartao.nome_estabelecimento}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, nome_estabelecimento: e.target.value })}
                                    placeholder="Ex: Magazine Luiza, Mercado..."
                                    required
                                />
                                <InputError message={formErrorsCartao.nome_estabelecimento} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="valor_cartao" value="Valor Total" />
                                <TextInput
                                    id="valor_cartao"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="mt-1 block w-full"
                                    value={formDataCartao.valor}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, valor: e.target.value })}
                                    placeholder="0.00"
                                    required
                                />
                                <InputError message={formErrorsCartao.valor} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="data_compra_cartao" value="Data da Compra" />
                                <TextInput
                                    id="data_compra_cartao"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={formDataCartao.data_compra}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, data_compra: e.target.value })}
                                    required
                                />
                                <InputError message={formErrorsCartao.data_compra} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="total_parcelas_cartao" value="Número de Parcelas" />
                                <TextInput
                                    id="total_parcelas_cartao"
                                    type="number"
                                    min="1"
                                    max="60"
                                    className="mt-1 block w-full"
                                    value={formDataCartao.total_parcelas}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, total_parcelas: e.target.value })}
                                    placeholder="Ex: 12"
                                    required
                                />
                                <p className="mt-1 text-sm text-gray-500">
                                    Valor por parcela: R$ {formDataCartao.valor && formDataCartao.total_parcelas 
                                        ? (parseFloat(formDataCartao.valor) / parseInt(formDataCartao.total_parcelas)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                                        : '0,00'}
                                </p>
                                <InputError message={formErrorsCartao.total_parcelas} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="categoria_cartao" value="Categoria" />
                                <select
                                    id="categoria_cartao"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={formDataCartao.categoria}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, categoria: e.target.value })}
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categoriasCartao.map(categoria => (
                                        <option key={categoria} value={categoria}>{categoria}</option>
                                    ))}
                                </select>
                                <InputError message={formErrorsCartao.categoria} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="local_cartao" value="Local/Endereço" />
                                <TextInput
                                    id="local_cartao"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formDataCartao.local}
                                    onChange={(e) => setFormDataCartao({ ...formDataCartao, local: e.target.value })}
                                    placeholder="Ex: Shopping Center, Rua..."
                                />
                                <InputError message={formErrorsCartao.local} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="observacoes_cartao" value="Observações" />
                            <textarea
                                id="observacoes_cartao"
                                rows={3}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={formDataCartao.observacoes}
                                onChange={(e) => setFormDataCartao({ ...formDataCartao, observacoes: e.target.value })}
                                placeholder="Observações sobre a compra..."
                            />
                            <InputError message={formErrorsCartao.observacoes} className="mt-2" />
                        </div>

                        <div className="flex space-x-4">
                            <PrimaryButton type="submit">
                                {editingCartao ? 'Atualizar' : 'Salvar'}
                            </PrimaryButton>
                            <button
                                type="button"
                                onClick={resetFormCartao}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de Compras no Cartão de Crédito */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Compras no Cartão de Crédito
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {cartaoCredito.length === 0 ? (
                        <div className="px-6 py-4 text-center text-gray-500">
                            Nenhuma compra no cartão cadastrada
                        </div>
                    ) : (
                        cartaoCredito.map((cartao) => (
                            <div key={cartao.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="flex items-center space-x-2">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {cartao.nome_estabelecimento}
                                                    </p>
                                                    {cartao.categoria && (
                                                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                                                            {cartao.categoria}
                                                        </span>
                                                    )}
                                                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                                                        {cartao.parcela_atual}/{cartao.total_parcelas}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                                                    <span>📅 {new Date(cartao.data_compra).toLocaleDateString('pt-BR')}</span>
                                                    {cartao.local && (
                                                        <span>📍 {cartao.local}</span>
                                                    )}
                                                    {cartao.observacoes && (
                                                        <span className="text-gray-600">💬 {cartao.observacoes}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="text-right">
                                            <span className="text-lg font-bold text-purple-600">
                                                R$ {cartao.valor_parcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                            </span>
                                            <p className="text-xs text-gray-500">
                                                / mês (Total: R$ {cartao.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                                            </p>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEditCartao(cartao)}
                                                className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDeleteCartao(cartao.id)}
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
