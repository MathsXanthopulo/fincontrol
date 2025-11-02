<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Configuracao;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class ConfiguracaoController extends Controller
{
    /**
     * Obter configurações do usuário
     */
    public function index(): JsonResponse
    {
        $config = Configuracao::obterOuCriar(Auth::id());
        return response()->json($config);
    }

    /**
     * Atualizar configurações
     */
    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'economia_mensal_programada' => 'required|numeric|min:0'
        ]);

        $config = Configuracao::obterOuCriar(Auth::id());
        $config->update([
            'economia_mensal_programada' => $request->economia_mensal_programada
        ]);

        return response()->json($config);
    }
}
