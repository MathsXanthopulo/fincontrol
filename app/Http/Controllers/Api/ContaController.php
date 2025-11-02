<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conta;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class ContaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $contas = Auth::user()->contas()
            ->orderBy('data_vencimento')
            ->get();

        return response()->json($contas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'descricao' => 'required|string|max:255',
            'empresa_pessoa' => 'nullable|string|max:255',
            'valor' => 'required|numeric|min:0',
            'data_vencimento' => 'required|date',
            'status' => ['sometimes', Rule::in(['pago', 'em_aberto'])],
            'eh_parcelada' => 'sometimes|boolean',
            'total_parcelas' => 'nullable|integer|min:1|max:60',
            'categoria' => 'nullable|string|max:100',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        $conta = Auth::user()->contas()->create([
            'descricao' => $request->descricao,
            'empresa_pessoa' => $request->empresa_pessoa,
            'valor' => $request->valor,
            'data_vencimento' => $request->data_vencimento,
            'status' => $request->status ?? 'em_aberto',
            'eh_parcelada' => $request->eh_parcelada ?? false,
            'total_parcelas' => $request->total_parcelas,
            'parcela_atual' => $request->total_parcelas ? 1 : null,
            'categoria' => $request->categoria,
            'observacoes' => $request->observacoes
        ]);

        // Se for parcelada, criar as demais parcelas
        if ($request->eh_parcelada && $request->total_parcelas > 1) {
            $this->criarParcelas($conta, $request->total_parcelas, $request->data_vencimento);
        }

        return response()->json($conta, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $conta = Auth::user()->contas()->findOrFail($id);
        return response()->json($conta);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $conta = Auth::user()->contas()->findOrFail($id);

        $request->validate([
            'descricao' => 'sometimes|string|max:255',
            'valor' => 'sometimes|numeric|min:0',
            'data_vencimento' => 'sometimes|date',
            'status' => ['sometimes', Rule::in(['pago', 'em_aberto'])]
        ]);

        $conta->update($request->only(['descricao', 'valor', 'data_vencimento', 'status']));

        return response()->json($conta);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $conta = Auth::user()->contas()->findOrFail($id);
        $conta->delete();

        return response()->json(['message' => 'Conta removida com sucesso']);
    }

    /**
     * Marcar conta como paga
     */
    public function marcarComoPaga(string $id): JsonResponse
    {
        $conta = Auth::user()->contas()->findOrFail($id);
        $conta->update(['status' => 'pago']);

        return response()->json($conta);
    }

    /**
     * Obter contas do mês atual
     */
    public function mesAtual(): JsonResponse
    {
        $contas = Auth::user()->contas()
            ->doMesAtual()
            ->orderBy('data_vencimento')
            ->get();

        return response()->json($contas);
    }

    /**
     * Criar parcelas para uma conta parcelada
     */
    private function criarParcelas($contaOriginal, $totalParcelas, $dataPrimeiraParcela)
    {
        $valorParcela = $contaOriginal->valor / $totalParcelas;
        
        for ($i = 2; $i <= $totalParcelas; $i++) {
            $dataVencimento = \Carbon\Carbon::parse($dataPrimeiraParcela)->addMonths($i - 1);
            
            Auth::user()->contas()->create([
                'descricao' => $contaOriginal->descricao,
                'empresa_pessoa' => $contaOriginal->empresa_pessoa,
                'valor' => $valorParcela,
                'data_vencimento' => $dataVencimento,
                'status' => 'em_aberto',
                'eh_parcelada' => true,
                'total_parcelas' => $totalParcelas,
                'parcela_atual' => $i,
                'categoria' => $contaOriginal->categoria,
                'observacoes' => $contaOriginal->observacoes
            ]);
        }
    }

    /**
     * Obter contas com filtros
     */
    public function filtrar(Request $request): JsonResponse
    {
        $query = Auth::user()->contas();

        // Filtro por status
        if ($request->has('status') && $request->status !== 'todos') {
            $query->where('status', $request->status);
        }

        // Filtro por categoria
        if ($request->has('categoria') && $request->categoria !== 'todas') {
            $query->where('categoria', $request->categoria);
        }

        // Filtro por empresa/pessoa
        if ($request->has('empresa_pessoa') && $request->empresa_pessoa) {
            $query->where('empresa_pessoa', 'like', "%{$request->empresa_pessoa}%");
        }

        // Filtro por parceladas
        if ($request->has('tipo_conta')) {
            if ($request->tipo_conta === 'parceladas') {
                $query->where('eh_parcelada', true);
            } elseif ($request->tipo_conta === 'avista') {
                $query->where('eh_parcelada', false);
            }
        }

        // Filtro por período
        if ($request->has('data_inicio') && !empty($request->data_inicio)) {
            $query->where('data_vencimento', '>=', $request->data_inicio);
        }

        if ($request->has('data_fim') && !empty($request->data_fim)) {
            $query->where('data_vencimento', '<=', $request->data_fim);
        }

        // Ordenação
        $ordenacao = $request->get('ordenacao', 'data_vencimento');
        $direcao = $request->get('direcao', 'asc');
        $query->orderBy($ordenacao, $direcao);

        $contas = $query->get();

        return response()->json($contas);
    }

    /**
     * Obter categorias disponíveis
     */
    public function categorias(): JsonResponse
    {
        $categorias = (new \App\Models\Conta())->getCategoriasDisponiveis();
        return response()->json($categorias);
    }
}
