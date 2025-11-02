<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conta;
use App\Models\Salario;
use App\Models\ReceitaExtra;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Obter dados do dashboard
     */
    public function index(): JsonResponse
    {
        $user = Auth::user();
        
        // Salários
        $salarios = $user->salarios()->get();
        $totalSalarios = $salarios->sum('valor');
        
        // Receitas Extras
        $receitasExtras = $user->receitasExtras()->get();
        $totalReceitasExtras = $receitasExtras->sum('valor');
        
        // Total geral de receitas
        $totalReceitas = $totalSalarios + $totalReceitasExtras;
        
        // Contas do mês atual
        $contasMesAtual = $user->contas()->doMesAtual()->get();
        $totalDespesasMesAtual = $contasMesAtual->sum('valor');
        $totalDespesasPagasMesAtual = $contasMesAtual->where('status', 'pago')->sum('valor');
        $totalDespesasEmAbertoMesAtual = $contasMesAtual->where('status', 'em_aberto')->sum('valor');
        
        // Contas do mês anterior
        $contasMesAnterior = $user->contas()->doMesAnterior()->get();
        $totalDespesasMesAnterior = $contasMesAnterior->sum('valor');
        
        // Projeção financeira (salários + receitas extras - despesas)
        $projecaoFinanceira = $totalReceitas - $totalDespesasMesAtual;
        
        // Dados para gráficos
        $dadosGrafico = [
            'mes_atual' => [
                'receitas' => $totalReceitas,
                'despesas' => $totalDespesasMesAtual,
                'saldo' => $projecaoFinanceira
            ],
            'mes_anterior' => [
                'receitas' => $totalReceitas, // Mesmo total de receitas
                'despesas' => $totalDespesasMesAnterior,
                'saldo' => $totalReceitas - $totalDespesasMesAnterior
            ]
        ];
        
        // Contas em aberto do mês atual
        $contasEmAberto = $contasMesAtual->where('status', 'em_aberto')->values();
        
        // Verificar se pode adicionar contas do próximo mês
        $podeAdicionarProximoMes = $contasMesAtual->where('status', 'em_aberto')->isEmpty();
        
        return response()->json([
            'resumo' => [
                'total_receitas' => $totalReceitas,
                'total_salarios' => $totalSalarios,
                'total_receitas_extras' => $totalReceitasExtras,
                'total_despesas_mes_atual' => $totalDespesasMesAtual,
                'total_despesas_pagas_mes_atual' => $totalDespesasPagasMesAtual,
                'total_despesas_em_aberto_mes_atual' => $totalDespesasEmAbertoMesAtual,
                'saldo_projetado' => $projecaoFinanceira,
                'total_despesas_mes_anterior' => $totalDespesasMesAnterior
            ],
            'salarios' => $salarios,
            'receitas_extras' => $receitasExtras,
            'contas_em_aberto' => $contasEmAberto,
            'dados_grafico' => $dadosGrafico,
            'pode_adicionar_proximo_mes' => $podeAdicionarProximoMes,
            'mes_atual' => Carbon::now()->format('Y-m'),
            'mes_anterior' => Carbon::now()->subMonth()->format('Y-m')
        ]);
    }
    
    /**
     * Obter dados para gráfico de comparação mensal
     */
    public function graficoComparacao(): JsonResponse
    {
        $user = Auth::user();
        
        $mesAtual = Carbon::now();
        $mesAnterior = Carbon::now()->subMonth();
        
        // Receitas (salários + receitas extras)
        $totalSalarios = $user->salarios()->sum('valor');
        $totalReceitasExtras = $user->receitasExtras()->sum('valor');
        $totalReceitas = $totalSalarios + $totalReceitasExtras;
        
        // Despesas por mês
        $despesasMesAtual = $user->contas()
            ->whereMonth('data_vencimento', $mesAtual->month)
            ->whereYear('data_vencimento', $mesAtual->year)
            ->sum('valor');
            
        $despesasMesAnterior = $user->contas()
            ->whereMonth('data_vencimento', $mesAnterior->month)
            ->whereYear('data_vencimento', $mesAnterior->year)
            ->sum('valor');
        
        return response()->json([
            'labels' => [
                $mesAnterior->format('M/Y'),
                $mesAtual->format('M/Y')
            ],
            'receitas' => [$totalReceitas, $totalReceitas],
            'despesas' => [$despesasMesAnterior, $despesasMesAtual],
            'saldos' => [
                $totalReceitas - $despesasMesAnterior,
                $totalReceitas - $despesasMesAtual
            ]
        ]);
    }
}
