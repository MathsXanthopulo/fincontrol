<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conta;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class RelatorioController extends Controller
{
    /**
     * Listar contas pagas com filtros
     */
    public function contasPagas(Request $request): JsonResponse
    {
        $query = Auth::user()->contas()->pagas();

        // Filtro por data (dia específico)
        if ($request->has('data') && !empty($request->data)) {
            $query->whereDate('data_vencimento', $request->data);
        }

        // Filtro por mês
        if ($request->has('mes') && !empty($request->mes)) {
            $mes = Carbon::createFromFormat('Y-m', $request->mes);
            $query->whereMonth('data_vencimento', $mes->month)
                  ->whereYear('data_vencimento', $mes->year);
        }

        // Filtro por valor mínimo
        if ($request->has('valor_min') && !empty($request->valor_min)) {
            $query->where('valor', '>=', $request->valor_min);
        }

        // Filtro por valor máximo
        if ($request->has('valor_max') && !empty($request->valor_max)) {
            $query->where('valor', '<=', $request->valor_max);
        }

        // Filtro por categoria
        if ($request->has('categoria') && !empty($request->categoria) && $request->categoria !== 'todas') {
            $query->where('categoria', $request->categoria);
        }

        // Ordenação
        $ordenacao = $request->get('ordenacao', 'data_vencimento');
        $direcao = $request->get('direcao', 'desc');
        $query->orderBy($ordenacao, $direcao);

        $contas = $query->get();

        return response()->json($contas);
    }

    /**
     * Obter gastos mensais (últimos 12 meses)
     */
    public function gastosMensais(): JsonResponse
    {
        $user = Auth::user();
        
        $gastosMensais = $user->contas()
            ->pagas()
            ->select(
                DB::raw('YEAR(data_vencimento) as ano'),
                DB::raw('MONTH(data_vencimento) as mes'),
                DB::raw('SUM(valor) as total')
            )
            ->where('data_vencimento', '>=', Carbon::now()->subMonths(12))
            ->groupBy('ano', 'mes')
            ->orderBy('ano', 'desc')
            ->orderBy('mes', 'desc')
            ->get();

        $mesesComGastos = [];
        foreach ($gastosMensais as $gasto) {
            $mesesComGastos[] = [
                'ano' => $gasto->ano,
                'mes' => $gasto->mes,
                'mes_nome' => Carbon::create($gasto->ano, $gasto->mes, 1)->format('M/Y'),
                'total' => (float) $gasto->total
            ];
        }

        return response()->json($mesesComGastos);
    }

    /**
     * Obter projeção do mês atual
     */
    public function projecaoMesAtual(): JsonResponse
    {
        $user = Auth::user();
        $mesAtual = Carbon::now();

        // Total gasto até agora no mês (contas pagas)
        $gastoAtual = $user->contas()
            ->whereMonth('data_vencimento', $mesAtual->month)
            ->whereYear('data_vencimento', $mesAtual->year)
            ->pagas()
            ->sum('valor');

        // Total de contas do mês (pagas + em aberto)
        $totalContasMes = $user->contas()
            ->whereMonth('data_vencimento', $mesAtual->month)
            ->whereYear('data_vencimento', $mesAtual->year)
            ->sum('valor');

        // Contas ainda em aberto
        $contasEmAberto = $user->contas()
            ->whereMonth('data_vencimento', $mesAtual->month)
            ->whereYear('data_vencimento', $mesAtual->year)
            ->emAberto()
            ->sum('valor');

        // Dia atual do mês
        $diaAtual = $mesAtual->day;
        $diasNoMes = $mesAtual->daysInMonth;

        // Projeção baseada na média diária até agora
        $mediaDiaria = $diaAtual > 0 ? $gastoAtual / $diaAtual : 0;
        $projecaoMes = $mediaDiaria * $diasNoMes;

        // Média dos últimos 3 meses para comparação
        $ultimos3Meses = $user->contas()
            ->pagas()
            ->where('data_vencimento', '>=', Carbon::now()->subMonths(3)->startOfMonth())
            ->where('data_vencimento', '<', $mesAtual->startOfMonth())
            ->select(
                DB::raw('SUM(valor) as total'),
                DB::raw('COUNT(DISTINCT DATE_FORMAT(data_vencimento, "%Y-%m")) as meses')
            )
            ->first();

        $mediaUltimosMeses = 0;
        if ($ultimos3Meses && $ultimos3Meses->meses > 0) {
            $mediaUltimosMeses = (float) $ultimos3Meses->total / (float) $ultimos3Meses->meses;
        }

        return response()->json([
            'mes_atual' => $mesAtual->format('M/Y'),
            'gasto_atual' => (float) $gastoAtual,
            'contas_em_aberto' => (float) $contasEmAberto,
            'total_previsto_mes' => (float) $totalContasMes,
            'dia_atual' => $diaAtual,
            'dias_no_mes' => $diasNoMes,
            'media_diaria' => round($mediaDiaria, 2),
            'projecao_mes' => round($projecaoMes, 2),
            'media_ultimos_meses' => round($mediaUltimosMeses, 2),
            'diferenca_media' => round($projecaoMes - $mediaUltimosMeses, 2)
        ]);
    }

    /**
     * Resumo geral de gastos por categoria
     */
    public function gastosPorCategoria(Request $request): JsonResponse
    {
        $user = Auth::user();
        $query = $user->contas()->pagas();

        // Filtro por mês
        if ($request->has('mes') && !empty($request->mes)) {
            $mes = Carbon::createFromFormat('Y-m', $request->mes);
            $query->whereMonth('data_vencimento', $mes->month)
                  ->whereYear('data_vencimento', $mes->year);
        } else {
            // Se não especificar, usa o mês atual
            $query->whereMonth('data_vencimento', Carbon::now()->month)
                  ->whereYear('data_vencimento', Carbon::now()->year);
        }

        $gastosPorCategoria = $query
            ->select('categoria', DB::raw('SUM(valor) as total'), DB::raw('COUNT(*) as quantidade'))
            ->whereNotNull('categoria')
            ->groupBy('categoria')
            ->orderBy('total', 'desc')
            ->get();

        $semCategoria = $query
            ->whereNull('categoria')
            ->select(DB::raw('"Sem Categoria" as categoria'), DB::raw('SUM(valor) as total'), DB::raw('COUNT(*) as quantidade'))
            ->first();

        $resultado = $gastosPorCategoria->map(function ($item) {
            return [
                'categoria' => $item->categoria,
                'total' => (float) $item->total,
                'quantidade' => (int) $item->quantidade
            ];
        });

        if ($semCategoria && $semCategoria->total > 0) {
            $resultado->push([
                'categoria' => 'Sem Categoria',
                'total' => (float) $semCategoria->total,
                'quantidade' => (int) $semCategoria->quantidade
            ]);
        }

        return response()->json($resultado);
    }
}
