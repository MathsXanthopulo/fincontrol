<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Compra;
use App\Models\Configuracao;
use App\Models\Salario;
use App\Models\ReceitaExtra;
use App\Models\Conta;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class CompraController extends Controller
{
    public function index(): JsonResponse
    {
        $compras = Auth::user()->compras()->orderBy('data_prevista')->get();
        return response()->json($compras);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'descricao' => 'required|string|max:255',
            'valor' => 'required|numeric|min:0',
            'data_prevista' => 'required|date',
            'forma_pagamento' => 'sometimes|in:vista,cartao',
            'parcelas' => 'nullable|integer|min:1|max:60',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        $compra = Auth::user()->compras()->create([
            'descricao' => $request->descricao,
            'valor' => $request->valor,
            'data_prevista' => $request->data_prevista,
            'forma_pagamento' => $request->forma_pagamento ?? 'vista',
            'parcelas' => $request->parcelas,
            'status' => 'planejada',
            'observacoes' => $request->observacoes
        ]);

        return response()->json($compra, 201);
    }

    public function show(string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);
        return response()->json($compra);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);

        $request->validate([
            'descricao' => 'sometimes|string|max:255',
            'valor' => 'sometimes|numeric|min:0',
            'data_prevista' => 'sometimes|date',
            'forma_pagamento' => 'sometimes|in:vista,cartao',
            'parcelas' => 'nullable|integer|min:1|max:60',
            'status' => 'sometimes|in:planejada,comprada,cancelada',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        $compra->update($request->only([
            'descricao',
            'valor',
            'data_prevista',
            'forma_pagamento',
            'parcelas',
            'status',
            'observacoes'
        ]));

        return response()->json($compra);
    }

    public function destroy(string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);
        $compra->delete();

        return response()->json(['message' => 'Compra removida com sucesso']);
    }

    /**
     * Calcular economia necessária para uma compra
     */
    public function calcularEconomia(string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);
        $config = Configuracao::obterOuCriar(Auth::id());
        
        $mesesRestantes = $compra->meses_restantes;
        $economiaMensal = $compra->calcularEconomiaMensal($config->economia_mensal_programada);

        return response()->json([
            'compra' => $compra,
            'meses_restantes' => $mesesRestantes,
            'economia_mensal_programada' => $config->economia_mensal_programada,
            'economia_mensal_necessaria' => $economiaMensal,
            'total_a_economizar' => $compra->valor,
            'ja_economizado' => ($config->economia_mensal_programada * $mesesRestantes)
        ]);
    }

    /**
     * Sugerir parcelas para compra no cartão
     */
    public function sugerirParcelas(string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);
        $config = Configuracao::obterOuCriar(Auth::id());
        
        // Calcular receita mensal
        $salarios = Auth::user()->salarios()->sum('valor');
        $receitasExtras = Auth::user()->receitasExtras()->sum('valor');
        $receitaMensal = $salarios + $receitasExtras;
        
        // Calcular despesas mensais médias
        $contasMesAtual = Auth::user()->contas()->doMesAtual()->get();
        $despesasMensais = $contasMesAtual->sum('valor');
        
        // Adicionar gastos com cartão do mês
        $cartaoMes = Auth::user()->cartaoCredito()->doMesAtual()->sum('valor_parcela');
        $despesasMensais += $cartaoMes;
        
        $sugestao = $compra->sugerirParcelas(
            $receitaMensal,
            $despesasMensais,
            $config->economia_mensal_programada
        );

        return response()->json([
            'compra' => $compra,
            'receita_mensal' => $receitaMensal,
            'despesas_mensais' => $despesasMensais,
            'economia_mensal_programada' => $config->economia_mensal_programada,
            'disponivel_mensal' => $sugestao['disponivel_mensal'],
            'sugestao' => $sugestao
        ]);
    }

    /**
     * Realizar compra (converter em compra no cartão ou marcar como comprada)
     */
    public function realizarCompra(Request $request, string $id): JsonResponse
    {
        $compra = Auth::user()->compras()->findOrFail($id);
        
        $request->validate([
            'forma_pagamento' => 'required|in:vista,cartao',
            'parcelas' => 'required_if:forma_pagamento,cartao|integer|min:1|max:60',
            'nome_estabelecimento' => 'required_if:forma_pagamento,cartao|string|max:255',
            'data_compra' => 'required|date',
            'local' => 'nullable|string|max:255'
        ]);

        if ($request->forma_pagamento === 'cartao') {
            // Criar compra no cartão de crédito
            $valorParcela = $compra->valor / $request->parcelas;
            
            $cartaoCredito = Auth::user()->cartaoCredito()->create([
                'nome_estabelecimento' => $request->nome_estabelecimento,
                'valor' => $compra->valor,
                'valor_parcela' => $valorParcela,
                'data_compra' => $request->data_compra,
                'local' => $request->local,
                'total_parcelas' => $request->parcelas,
                'parcela_atual' => 1,
                'eh_compra_planejada' => true,
                'compra_id' => $compra->id
            ]);

            $compra->update([
                'status' => 'comprada',
                'forma_pagamento' => 'cartao',
                'parcelas' => $request->parcelas
            ]);

            return response()->json([
                'compra' => $compra,
                'cartao_credito' => $cartaoCredito,
                'message' => 'Compra realizada no cartão de crédito'
            ], 201);
        } else {
            // Compra à vista
            $compra->update([
                'status' => 'comprada',
                'forma_pagamento' => 'vista'
            ]);

            return response()->json([
                'compra' => $compra,
                'message' => 'Compra realizada à vista'
            ]);
        }
    }
}
