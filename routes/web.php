<?php

use App\Http\Controllers\Api\ContaController;
use App\Http\Controllers\Api\SalarioController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ReceitaExtraController;
use App\Http\Controllers\Api\CompraController;
use App\Http\Controllers\Api\CartaoCreditoController;
use App\Http\Controllers\Api\ConfiguracaoController;
use App\Http\Controllers\Api\RelatorioController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/contas', function () {
    return Inertia::render('Contas');
})->middleware(['auth', 'verified'])->name('contas');

Route::get('/salarios', function () {
    return Inertia::render('Salarios');
})->middleware(['auth', 'verified'])->name('salarios');

Route::get('/compras', function () {
    return Inertia::render('Compras');
})->middleware(['auth', 'verified'])->name('compras');

Route::get('/relatorios', function () {
    return Inertia::render('Relatorios');
})->middleware(['auth', 'verified'])->name('relatorios');

Route::get('/cartao-credito', function () {
    return Inertia::render('CartaoCredito');
})->middleware(['auth', 'verified'])->name('cartao-credito');

// Rotas da API para o FinControl
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Dashboard
    Route::get('/api/dashboard', [DashboardController::class, 'index']);
    Route::get('/api/dashboard/grafico-comparacao', [DashboardController::class, 'graficoComparacao']);
    
    // Contas - Rotas específicas ANTES do apiResource
    Route::get('/api/contas/filtrar', [ContaController::class, 'filtrar']);
    Route::get('/api/contas/categorias', [ContaController::class, 'categorias']);
    Route::get('/api/contas/mes-atual', [ContaController::class, 'mesAtual']);
    Route::patch('/api/contas/{id}/marcar-paga', [ContaController::class, 'marcarComoPaga']);
    Route::apiResource('/api/contas', ContaController::class);
    
    // Salários
    Route::apiResource('/api/salarios', SalarioController::class);
    Route::get('/api/salarios/total', [SalarioController::class, 'total']);
    
    // Receitas Extras
    Route::get('/api/receitas-extras/categorias', [ReceitaExtraController::class, 'categorias']);
    Route::get('/api/receitas-extras/total', [ReceitaExtraController::class, 'total']);
    Route::apiResource('/api/receitas-extras', ReceitaExtraController::class);
    
    // Compras (Sonhos/Metas) - Rotas específicas ANTES do apiResource
    Route::get('/api/compras/calcular-economia/{id}', [CompraController::class, 'calcularEconomia']);
    Route::get('/api/compras/sugerir-parcelas/{id}', [CompraController::class, 'sugerirParcelas']);
    Route::post('/api/compras/realizar/{id}', [CompraController::class, 'realizarCompra']);
    Route::apiResource('/api/compras', CompraController::class);
    
    // Cartão de Crédito
    Route::get('/api/cartao-credito/resumo', [CartaoCreditoController::class, 'resumo']);
    Route::get('/api/cartao-credito/categorias', [CartaoCreditoController::class, 'categorias']);
    Route::get('/api/cartao-credito/fatura-projetada', [CartaoCreditoController::class, 'faturaProjetada']);
    Route::get('/api/cartao-credito/limite-disponivel', [CartaoCreditoController::class, 'limiteDisponivel']);
    Route::get('/api/cartao-credito/parcelas-futuras', [CartaoCreditoController::class, 'parcelasFuturas']);
    Route::post('/api/cartao-credito/atualizar-limite', [CartaoCreditoController::class, 'atualizarLimite']);
    Route::apiResource('/api/cartao-credito', CartaoCreditoController::class);
    
    // Configurações
    Route::apiResource('/api/configuracoes', ConfiguracaoController::class)->only(['index', 'update']);
    
    // Relatórios
    Route::get('/api/relatorios/contas-pagas', [RelatorioController::class, 'contasPagas']);
    Route::get('/api/relatorios/gastos-mensais', [RelatorioController::class, 'gastosMensais']);
    Route::get('/api/relatorios/projecao-mes-atual', [RelatorioController::class, 'projecaoMesAtual']);
    Route::get('/api/relatorios/gastos-categoria', [RelatorioController::class, 'gastosPorCategoria']);
    
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
