<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ReceitaExtra;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class ReceitaExtraController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $receitas = Auth::user()->receitasExtras()->orderBy('data_recebimento', 'desc')->get();
        return response()->json($receitas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'descricao' => 'required|string|max:255',
            'valor' => 'required|numeric|min:0',
            'data_recebimento' => 'required|date',
            'categoria' => 'nullable|string|max:100',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        $receita = Auth::user()->receitasExtras()->create([
            'descricao' => $request->descricao,
            'valor' => $request->valor,
            'data_recebimento' => $request->data_recebimento,
            'categoria' => $request->categoria,
            'observacoes' => $request->observacoes
        ]);

        return response()->json($receita, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $receita = Auth::user()->receitasExtras()->findOrFail($id);
        return response()->json($receita);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $receita = Auth::user()->receitasExtras()->findOrFail($id);

        $request->validate([
            'descricao' => 'sometimes|string|max:255',
            'valor' => 'sometimes|numeric|min:0',
            'data_recebimento' => 'sometimes|date',
            'categoria' => 'nullable|string|max:100',
            'observacoes' => 'nullable|string|max:1000'
        ]);

        $receita->update($request->only([
            'descricao',
            'valor',
            'data_recebimento',
            'categoria',
            'observacoes'
        ]));

        return response()->json($receita);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $receita = Auth::user()->receitasExtras()->findOrFail($id);
        $receita->delete();

        return response()->json(['message' => 'Receita extra removida com sucesso']);
    }

    /**
     * Obter total das receitas extras
     */
    public function total(): JsonResponse
    {
        $total = Auth::user()->receitasExtras()->sum('valor');
        return response()->json(['total' => $total]);
    }

    /**
     * Obter categorias disponíveis
     */
    public function categorias(): JsonResponse
    {
        $categorias = ReceitaExtra::getCategoriasDisponiveis();
        return response()->json($categorias);
    }
}
