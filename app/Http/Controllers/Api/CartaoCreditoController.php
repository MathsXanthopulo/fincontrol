<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartaoCredito;
use App\Models\CartaoCreditoParcela;
use App\Models\Compra;
use App\Models\Configuracao;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class CartaoCreditoController extends Controller
{
    public function index(): JsonResponse
    {
        $compras = Auth::user()->cartaoCredito()
            ->with('parcelas')
            ->orderBy('data_compra', 'desc')
            ->get();
        return response()->json($compras);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'nome_estabelecimento' => 'required|string|max:255',
            'valor' => 'required|numeric|min:0',
            'data_compra' => 'required|date',
            'local' => 'nullable|string|max:255',
            'total_parcelas' => 'required|integer|min:1|max:60',
            'categoria' => 'nullable|string|max:100',
            'observacoes' => 'nullable|string|max:1000',
            'compra_id' => 'nullable|exists:compras,id'
        ]);

        $valorParcela = $request->valor / $request->total_parcelas;

        $cartaoCredito = Auth::user()->cartaoCredito()->create([
            'nome_estabelecimento' => $request->nome_estabelecimento,
            'valor' => $request->valor,
            'valor_parcela' => $valorParcela,
            'data_compra' => $request->data_compra,
            'local' => $request->local,
            'total_parcelas' => $request->total_parcelas,
            'parcela_atual' => 1,
            'categoria' => $request->categoria,
            'observacoes' => $request->observacoes,
            'eh_compra_planejada' => $request->compra_id ? true : false,
            'compra_id' => $request->compra_id
        ]);

        // Criar parcelas automaticamente
        $cartaoCredito->criarParcelas();

        // Recarregar com parcelas
        $cartaoCredito->load('parcelas');

        return response()->json($cartaoCredito, 201);
    }

    public function show(string $id): JsonResponse
    {
        $cartaoCredito = Auth::user()->cartaoCredito()
            ->with('parcelas')
            ->findOrFail($id);
        return response()->json($cartaoCredito);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $cartaoCredito = Auth::user()->cartaoCredito()->findOrFail($id);

        $request->validate([
            'nome_estabelecimento' => 'sometimes|string|max:255',
            'valor' => 'sometimes|numeric|min:0',
            'data_compra' => 'sometimes|date',
            'local' => 'nullable|string|max:255',
            'total_parcelas' => 'sometimes|integer|min:1|max:60',
            'parcela_atual' => 'sometimes|integer|min:1',
            'categoria' => 'nullable|string|max:100',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        // Se mudou o valor total, data de compra ou número de parcelas, recalcular parcelas
        if ($request->has('valor') || $request->has('total_parcelas') || $request->has('data_compra')) {
            $valor = $request->valor ?? $cartaoCredito->valor;
            $parcelas = $request->total_parcelas ?? $cartaoCredito->total_parcelas;
            $request->merge(['valor_parcela' => $valor / $parcelas]);
        }

        $cartaoCredito->update($request->only([
            'nome_estabelecimento',
            'valor',
            'valor_parcela',
            'data_compra',
            'local',
            'total_parcelas',
            'parcela_atual',
            'categoria',
            'observacoes'
        ]));

        // Recriar parcelas se valor, parcelas ou data mudaram
        if ($request->has('valor') || $request->has('total_parcelas') || $request->has('data_compra')) {
            $cartaoCredito->criarParcelas();
        }

        $cartaoCredito->load('parcelas');
        return response()->json($cartaoCredito);
    }

    public function destroy(string $id): JsonResponse
    {
        $cartaoCredito = Auth::user()->cartaoCredito()->findOrFail($id);
        $cartaoCredito->delete();

        return response()->json(['message' => 'Compra no cartão removida com sucesso']);
    }

    /**
     * Obter resumo de gastos no cartão
     */
    public function resumo(): JsonResponse
    {
        $user = Auth::user();
        
        // Total gasto no cartão
        $totalGasto = $user->cartaoCredito()->sum('valor');
        
        // Total de parcelas mensais ativas
        $totalParcelasMensais = $user->cartaoCredito()
            ->whereColumn('parcela_atual', '<=', 'total_parcelas')
            ->sum('valor_parcela');
        
        // Gastos do mês atual
        $gastosMesAtual = $user->cartaoCredito()->doMesAtual()->sum('valor_parcela');
        
        // Próximas parcelas (total de parcelas pendentes)
        $proximasParcelas = $user->cartaoCredito()
            ->whereColumn('parcela_atual', '<', 'total_parcelas')
            ->count();

        return response()->json([
            'total_gasto' => $totalGasto,
            'total_parcelas_mensais' => $totalParcelasMensais,
            'gastos_mes_atual' => $gastosMesAtual,
            'proximas_parcelas' => $proximasParcelas
        ]);
    }

    /**
     * Obter categorias disponíveis
     */
    public function categorias(): JsonResponse
    {
        $categorias = CartaoCredito::getCategoriasDisponiveis();
        return response()->json($categorias);
    }

    /**
     * Obter fatura projetada para um mês específico
     * Inclui compras planejadas se especificado
     */
    public function faturaProjetada(Request $request): JsonResponse
    {
        $user = Auth::user();
        $mes = $request->get('mes', Carbon::now()->format('Y-m'));
        $anoMes = Carbon::createFromFormat('Y-m', $mes);
        
        // Parcelas pendentes do mês
        $parcelas = CartaoCreditoParcela::where('user_id', $user->id)
            ->doMes($anoMes->month, $anoMes->year)
            ->pendentes()
            ->with('cartaoCredito')
            ->get();

        $totalFatura = $parcelas->sum('valor');

        // Se solicitar simulação de compras planejadas
        $comprasPlanejadas = [];
        if ($request->boolean('incluir_compras_planejadas')) {
            $comprasPlanejadas = $user->compras()
                ->where('status', 'planejada')
                ->where('forma_pagamento', 'cartao')
                ->get()
                ->filter(function ($compra) use ($anoMes) {
                    // Verificar se a compra cairia neste mês baseado na data prevista
                    $dataPrevista = Carbon::parse($compra->data_prevista);
                    return $dataPrevista->format('Y-m') === $anoMes->format('Y-m');
                })
                ->map(function ($compra) {
                    $valorParcela = $compra->parcelas 
                        ? $compra->valor / $compra->parcelas 
                        : $compra->valor;
                    
                    return [
                        'id' => $compra->id,
                        'descricao' => $compra->descricao,
                        'valor' => $compra->valor,
                        'parcelas' => $compra->parcelas ?? 1,
                        'valor_parcela' => $valorParcela,
                        'tipo' => 'planejada'
                    ];
                });

            $totalFatura += $comprasPlanejadas->sum('valor_parcela');
        }

        return response()->json([
            'mes' => $anoMes->format('M/Y'),
            'parcelas' => $parcelas->map(function ($parcela) {
                return [
                    'id' => $parcela->id,
                    'descricao' => $parcela->cartaoCredito->nome_estabelecimento,
                    'valor' => $parcela->valor,
                    'numero_parcela' => $parcela->numero_parcela,
                    'total_parcelas' => $parcela->cartaoCredito->total_parcelas,
                    'categoria' => $parcela->cartaoCredito->categoria,
                    'tipo' => 'real'
                ];
            }),
            'compras_planejadas' => $comprasPlanejadas->values(),
            'total_fatura' => $totalFatura,
            'quantidade_itens' => $parcelas->count() + $comprasPlanejadas->count()
        ]);
    }

    /**
     * Obter limite disponível do cartão
     */
    public function limiteDisponivel(): JsonResponse
    {
        $user = Auth::user();
        $config = Configuracao::obterOuCriar($user->id);
        
        // Total utilizado = soma do valor total de todas as compras
        // (não só as parcelas, mas o valor total da compra que compromete o limite)
        $totalUtilizado = $user->cartaoCredito()
            ->whereHas('parcelas', function($query) {
                $query->where('status', 'pendente');
            })
            ->distinct()
            ->sum('valor');

        $limiteTotal = $config->limite_cartao_credito ?? 0;
        $limiteDisponivel = max(0, $limiteTotal - $totalUtilizado);

        return response()->json([
            'limite_total' => $limiteTotal,
            'limite_utilizado' => $totalUtilizado,
            'limite_disponivel' => $limiteDisponivel,
            'percentual_utilizado' => $limiteTotal > 0 ? round(($totalUtilizado / $limiteTotal) * 100, 2) : 0
        ]);
    }

    /**
     * Atualizar limite do cartão
     */
    public function atualizarLimite(Request $request): JsonResponse
    {
        $request->validate([
            'limite_cartao_credito' => 'required|numeric|min:0'
        ]);

        $config = Configuracao::obterOuCriar(Auth::id());
        $config->update([
            'limite_cartao_credito' => $request->limite_cartao_credito
        ]);

        return response()->json($config);
    }

    /**
     * Obter parcelas futuras (próximos meses)
     */
    public function parcelasFuturas(): JsonResponse
    {
        $user = Auth::user();
        $mesAtual = Carbon::now();
        
        // Parcelas dos próximos 12 meses
        $parcelasPorMes = [];
        
        for ($i = 0; $i < 12; $i++) {
            $mes = $mesAtual->copy()->addMonths($i);
            
            $parcelas = CartaoCreditoParcela::where('user_id', $user->id)
                ->doMes($mes->month, $mes->year)
                ->pendentes()
                ->with('cartaoCredito')
                ->get();

            if ($parcelas->count() > 0) {
                $parcelasPorMes[] = [
                    'mes' => $mes->format('Y-m'),
                    'mes_nome' => $mes->format('M/Y'),
                    'total' => $parcelas->sum('valor'),
                    'quantidade_parcelas' => $parcelas->count(),
                    'parcelas' => $parcelas->map(function ($p) {
                        return [
                            'id' => $p->id,
                            'descricao' => $p->cartaoCredito->nome_estabelecimento,
                            'valor' => $p->valor,
                            'numero_parcela' => $p->numero_parcela . '/' . $p->cartaoCredito->total_parcelas
                        ];
                    })
                ];
            }
        }

        return response()->json($parcelasPorMes);
    }
}
