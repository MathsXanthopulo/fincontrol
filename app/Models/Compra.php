<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Compra extends Model
{
    protected $fillable = [
        'descricao',
        'valor',
        'data_prevista',
        'forma_pagamento',
        'parcelas',
        'status',
        'observacoes',
        'user_id'
    ];

    protected $casts = [
        'valor' => 'decimal:2',
        'data_prevista' => 'date',
        'parcelas' => 'integer'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function comprasCartao(): HasMany
    {
        return $this->hasMany(CartaoCredito::class);
    }

    /**
     * Calcular quantos meses até a data prevista
     */
    public function getMesesRestantesAttribute(): int
    {
        $hoje = Carbon::now();
        $dataPrevista = Carbon::parse($this->data_prevista);
        
        return max(0, $hoje->diffInMonths($dataPrevista, false));
    }

    /**
     * Calcular economia necessária por mês
     */
    public function calcularEconomiaMensal($economiaMensalProgramada = 0): float
    {
        $mesesRestantes = $this->meses_restantes;
        
        if ($mesesRestantes <= 0) {
            return 0;
        }

        $valorTotal = $this->valor;
        $valorLivre = $economiaMensalProgramada * $mesesRestantes;
        $valorNecessario = $valorTotal - $valorLivre;

        if ($valorNecessario <= 0) {
            return 0; // Já tem economia suficiente
        }

        return ceil(($valorNecessario / $mesesRestantes) * 100) / 100; // Arredonda para cima
    }

    /**
     * Sugerir número de parcelas para compra no cartão
     */
    public function sugerirParcelas($receitaMensal, $despesasMensais, $economiaMensalProgramada): array
    {
        $disponivelMensal = $receitaMensal - $despesasMensais - $economiaMensalProgramada;
        
        if ($disponivelMensal <= 0) {
            return [
                'parcelas' => null,
                'valor_parcela' => null,
                'mensagem' => 'Sem disponibilidade mensal para parcelar'
            ];
        }

        $maxParcelas = min(12, floor($this->valor / 50)); // Mínimo de R$ 50 por parcela
        $melhorParcelas = 1;
        $melhorValorParcela = $this->valor;

        // Tentar encontrar o maior número de parcelas que caiba no disponível
        for ($i = $maxParcelas; $i >= 1; $i--) {
            $valorParcela = $this->valor / $i;
            
            if ($valorParcela <= $disponivelMensal) {
                $melhorParcelas = $i;
                $melhorValorParcela = $valorParcela;
                break;
            }
        }

        return [
            'parcelas' => $melhorParcelas,
            'valor_parcela' => round($melhorValorParcela, 2),
            'disponivel_mensal' => $disponivelMensal,
            'mensagem' => $melhorValorParcela <= $disponivelMensal 
                ? "Sugestão: {$melhorParcelas}x de R$ " . number_format($melhorValorParcela, 2, ',', '.')
                : "Valor da parcela acima do disponível"
        ];
    }
}
