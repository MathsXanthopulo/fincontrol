<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReceitaExtra extends Model
{
    protected $table = 'receitas_extras';
    
    protected $fillable = [
        'descricao',
        'valor',
        'data_recebimento',
        'categoria',
        'observacoes',
        'user_id'
    ];

    protected $casts = [
        'valor' => 'decimal:2',
        'data_recebimento' => 'date'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function getCategoriasDisponiveis()
    {
        return [
            'Empréstimo',
            'Sorteio',
            'Dinheiro Esquecido',
            'Reembolso',
            'Venda',
            'Presente',
            'Bônus',
            'Outros'
        ];
    }
}
