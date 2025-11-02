<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartaoCreditoParcela extends Model
{
    protected $table = 'cartao_credito_parcelas';
    
    protected $fillable = [
        'cartao_credito_id',
        'numero_parcela',
        'valor',
        'data_vencimento',
        'status',
        'user_id'
    ];

    protected $casts = [
        'valor' => 'decimal:2',
        'data_vencimento' => 'date',
        'numero_parcela' => 'integer'
    ];

    public function cartaoCredito(): BelongsTo
    {
        return $this->belongsTo(CartaoCredito::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope para parcelas do mês
     */
    public function scopeDoMes($query, $mes, $ano)
    {
        return $query->whereMonth('data_vencimento', $mes)
                    ->whereYear('data_vencimento', $ano);
    }

    /**
     * Scope para parcelas pendentes
     */
    public function scopePendentes($query)
    {
        return $query->where('status', 'pendente');
    }
}
