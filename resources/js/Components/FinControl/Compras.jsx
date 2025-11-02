import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Compras() {
    const [compras, setCompras] = useState([]);
    const [configuracao, setConfiguracao] = useState({ economia_mensal_programada: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingCompra, setEditingCompra] = useState(null);
    const [selectedCompra, setSelectedCompra] = useState(null);
    const [showCalculo, setShowCalculo] = useState(false);
    const [showSugestao, setShowSugestao] = useState(false);
    const [calculoData, setCalculoData] = useState(null);
    const [sugestaoData, setSugestaoData] = useState(null);
    const [formData, setFormData] = useState({
        descricao: '',
        valor: '',
        data_prevista: '',
        forma_pagamento: 'vista',
        parcelas: '',
        observacoes: ''
    });
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        fetchCompras();
        fetchConfiguracao();
    }, []);

    const fetchCompras = async () => {
        try {
            const response = await axios.get('/api/compras');
            setCompras(response.data);
        } catch (err) {
            setError('Erro ao carregar compras');
            console.error(err);
        } finally {
            setLoading(false);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormErrors({});

        try {
            const dadosParaEnvio = {
                ...formData,
                parcelas: formData.forma_pagamento === 'cartao' ? parseInt(formData.parcelas) : null
            };

            if (editingCompra) {
                await axios.put(`/api/compras/${editingCompra.id}`, dadosParaEnvio);
            } else {
                await axios.post('/api/compras', dadosParaEnvio);
            }
            
            resetForm();
            fetchCompras();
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
            descricao: '',
            valor: '',
            data_prevista: '',
            forma_pagamento: 'vista',
            parcelas: '',
            observacoes: ''
        });
        setShowForm(false);
        setEditingCompra(null);
        setFormErrors({});
    };

    const handleEdit = (compra) => {
        setEditingCompra(compra);
        setFormData({
            descricao: compra.descricao,
            valor: compra.valor.toString(),
            data_prevista: compra.data_prevista,
            forma_pagamento: compra.forma_pagamento,
            parcelas: compra.parcelas?.toString() || '',
            observacoes: compra.observacoes || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (compraId) => {
        if (window.confirm('Tem certeza que deseja excluir esta compra?')) {
            try {
                await axios.delete(`/api/compras/${compraId}`);
                fetchCompras();
            } catch (err) {
                setError('Erro ao excluir compra');
            }
        }
    };

    const calcularEconomia = async (compra) => {
        try {
            const response = await axios.get(`/api/compras/calcular-economia/${compra.id}`);
            setCalculoData(response.data);
            setSelectedCompra(compra);
            setShowCalculo(true);
        } catch (err) {
            setError('Erro ao calcular economia');
        }
    };

    const sugerirParcelas = async (compra) => {
        try {
            const response = await axios.get(`/api/compras/sugerir-parcelas/${compra.id}`);
            setSugestaoData(response.data);
            setSelectedCompra(compra);
            setShowSugestao(true);
        } catch (err) {
            setError('Erro ao calcular sugestão de parcelas');
        }
    };

    const realizarCompra = async (compra, dados) => {
        try {
            await axios.post(`/api/compras/realizar/${compra.id}`, dados);
            setShowSugestao(false);
            fetchCompras();
            alert('Compra realizada com sucesso!');
        } catch (err) {
            setError('Erro ao realizar compra');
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

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Compras Planejadas</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Economia Mensal Programada: R$ {configuracao.economia_mensal_programada?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                    </p>
                </div>
                <PrimaryButton onClick={() => setShowForm(true)}>
                    Nova Compra
                </PrimaryButton>
            </div>

            {/* Formulário */}
            {showForm && (
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {editingCompra ? 'Editar Compra' : 'Nova Compra Planejada'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="descricao" value="Descrição da Compra" />
                                <TextInput
                                    id="descricao"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.descricao}
                                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                    placeholder="Ex: Sofá, Notebook, Viagem..."
                                    required
                                />
                                <InputError message={formErrors.descricao} className="mt-2" />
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
                                <InputLabel htmlFor="data_prevista" value="Data Prevista para Compra" />
                                <TextInput
                                    id="data_prevista"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={formData.data_prevista}
                                    onChange={(e) => setFormData({ ...formData, data_prevista: e.target.value })}
                                    required
                                />
                                <InputError message={formErrors.data_prevista} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel htmlFor="forma_pagamento" value="Forma de Pagamento" />
                                <select
                                    id="forma_pagamento"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={formData.forma_pagamento}
                                    onChange={(e) => setFormData({ ...formData, forma_pagamento: e.target.value })}
                                >
                                    <option value="vista">À Vista</option>
                                    <option value="cartao">Cartão de Crédito</option>
                                </select>
                                <InputError message={formErrors.forma_pagamento} className="mt-2" />
                            </div>

                            {formData.forma_pagamento === 'cartao' && (
                                <div>
                                    <InputLabel htmlFor="parcelas" value="Número de Parcelas (Opcional)" />
                                    <TextInput
                                        id="parcelas"
                                        type="number"
                                        min="1"
                                        max="60"
                                        className="mt-1 block w-full"
                                        value={formData.parcelas}
                                        onChange={(e) => setFormData({ ...formData, parcelas: e.target.value })}
                                        placeholder="Ex: 12"
                                    />
                                    <p className="mt-1 text-sm text-gray-500">
                                        Deixe em branco para calcular depois
                                    </p>
                                    <InputError message={formErrors.parcelas} className="mt-2" />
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
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal de Cálculo de Economia */}
            {showCalculo && calculoData && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                Cálculo de Economia - {selectedCompra?.descricao}
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Valor da Compra:</span>
                                    <span className="font-bold">R$ {calculoData.compra?.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Meses Restantes:</span>
                                    <span className="font-bold">{calculoData.meses_restantes} meses</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Economia Mensal Programada:</span>
                                    <span className="font-bold">R$ {calculoData.economia_mensal_programada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Já Economizado:</span>
                                    <span className="font-bold text-green-600">R$ {calculoData.ja_economizado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="border-t pt-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-700 font-medium">Economia Mensal Necessária:</span>
                                        <span className={`font-bold text-lg ${calculoData.economia_mensal_necessaria > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                            R$ {calculoData.economia_mensal_necessaria.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    {calculoData.economia_mensal_necessaria === 0 && (
                                        <p className="text-sm text-green-600 mt-2">
                                            ✅ Você já tem economia suficiente para esta compra!
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4">
                                <button
                                    onClick={() => setShowCalculo(false)}
                                    className="w-full px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                >
                                    Fechar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Sugestão de Parcelas */}
            {showSugestao && sugestaoData && selectedCompra && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                Sugestão de Parcelas - {selectedCompra?.descricao}
                            </h3>
                            <div className="space-y-3 mb-4">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Valor da Compra:</span>
                                    <span className="font-bold">R$ {sugestaoData.compra?.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Receita Mensal:</span>
                                    <span className="font-bold">R$ {sugestaoData.receita_mensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Despesas Mensais:</span>
                                    <span className="font-bold">R$ {sugestaoData.despesas_mensais.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Economia Programada:</span>
                                    <span className="font-bold">R$ {sugestaoData.economia_mensal_programada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between border-t pt-2">
                                    <span className="text-gray-700 font-medium">Disponível Mensal:</span>
                                    <span className="font-bold text-blue-600">R$ {sugestaoData.disponivel_mensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                </div>
                                {sugestaoData.sugestao?.parcelas && (
                                    <div className="bg-blue-50 p-3 rounded-md">
                                        <p className="text-blue-800 font-medium">
                                            {sugestaoData.sugestao.mensagem}
                                        </p>
                                    </div>
                                )}
                            </div>
                            {sugestaoData.sugestao?.parcelas && (
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    const formData = new FormData(e.target);
                                    realizarCompra(selectedCompra, {
                                        forma_pagamento: 'cartao',
                                        parcelas: parseInt(formData.get('parcelas')),
                                        nome_estabelecimento: formData.get('nome_estabelecimento'),
                                        data_compra: formData.get('data_compra'),
                                        local: formData.get('local')
                                    });
                                }}>
                                    <div className="space-y-3">
                                        <div>
                                            <InputLabel value="Número de Parcelas" />
                                            <TextInput
                                                type="number"
                                                name="parcelas"
                                                min="1"
                                                max="60"
                                                defaultValue={sugestaoData.sugestao.parcelas}
                                                className="mt-1 block w-full"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <InputLabel value="Nome do Estabelecimento" />
                                            <TextInput
                                                type="text"
                                                name="nome_estabelecimento"
                                                className="mt-1 block w-full"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <InputLabel value="Data da Compra" />
                                            <TextInput
                                                type="date"
                                                name="data_compra"
                                                defaultValue={new Date().toISOString().split('T')[0]}
                                                className="mt-1 block w-full"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <InputLabel value="Local (Opcional)" />
                                            <TextInput
                                                type="text"
                                                name="local"
                                                className="mt-1 block w-full"
                                            />
                                        </div>
                                        <div className="flex space-x-2 mt-4">
                                            <PrimaryButton type="submit" className="flex-1">
                                                Realizar Compra
                                            </PrimaryButton>
                                            <button
                                                type="button"
                                                onClick={() => setShowSugestao(false)}
                                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                            {!sugestaoData.sugestao?.parcelas && (
                                <button
                                    onClick={() => setShowSugestao(false)}
                                    className="w-full px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                >
                                    Fechar
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Lista de Compras */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">
                        Compras Planejadas ({compras.length})
                    </h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {compras.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-500">
                            Nenhuma compra planejada ainda. Comece adicionando uma!
                        </div>
                    ) : (
                        compras.map((compra) => {
                            const hoje = new Date();
                            const dataPrevista = new Date(compra.data_prevista);
                            const mesesRestantes = Math.max(0, Math.floor((dataPrevista - hoje) / (1000 * 60 * 60 * 24 * 30)));

                            return (
                                <div key={compra.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-200">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <p className="text-lg font-semibold text-gray-900">
                                                    {compra.descricao}
                                                </p>
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                    compra.status === 'comprada' ? 'bg-green-100 text-green-800' :
                                                    compra.status === 'cancelada' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {compra.status === 'comprada' ? 'Comprada' :
                                                     compra.status === 'cancelada' ? 'Cancelada' :
                                                     'Planejada'}
                                                </span>
                                            </div>
                                            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                                                <span>💰 R$ {compra.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                                                <span>📅 {new Date(compra.data_prevista).toLocaleDateString('pt-BR')}</span>
                                                <span>⏱️ {mesesRestantes} meses restantes</span>
                                                <span>💳 {compra.forma_pagamento === 'cartao' ? 'Cartão' : 'À Vista'}</span>
                                                {compra.parcelas && (
                                                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                                                        {compra.parcelas}x
                                                    </span>
                                                )}
                                            </div>
                                            {compra.observacoes && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    💬 {compra.observacoes}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <div className="flex flex-col space-y-2">
                                                {compra.status === 'planejada' && (
                                                    <>
                                                        <button
                                                            onClick={() => calcularEconomia(compra)}
                                                            className="px-3 py-1 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
                                                        >
                                                            Calcular Economia
                                                        </button>
                                                        {compra.forma_pagamento === 'cartao' && (
                                                            <button
                                                                onClick={() => sugerirParcelas(compra)}
                                                                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                                            >
                                                                Sugerir Parcelas
                                                            </button>
                                                        )}
                                                    </>
                                                )}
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
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

