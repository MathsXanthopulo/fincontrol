<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salario;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class SalarioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $salarios = Auth::user()->salarios()->get();
        return response()->json($salarios);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'nome_pessoa' => 'required|string|max:255',
            'valor' => 'required|numeric|min:0'
        ]);

        $salario = Auth::user()->salarios()->create([
            'nome_pessoa' => $request->nome_pessoa,
            'valor' => $request->valor
        ]);

        return response()->json($salario, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $salario = Auth::user()->salarios()->findOrFail($id);
        return response()->json($salario);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $salario = Auth::user()->salarios()->findOrFail($id);

        $request->validate([
            'nome_pessoa' => 'sometimes|string|max:255',
            'valor' => 'sometimes|numeric|min:0'
        ]);

        $salario->update($request->only(['nome_pessoa', 'valor']));

        return response()->json($salario);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $salario = Auth::user()->salarios()->findOrFail($id);
        $salario->delete();

        return response()->json(['message' => 'Salário removido com sucesso']);
    }

    /**
     * Obter total dos salários
     */
    public function total(): JsonResponse
    {
        $total = Auth::user()->salarios()->sum('valor');
        return response()->json(['total' => $total]);
    }
}
