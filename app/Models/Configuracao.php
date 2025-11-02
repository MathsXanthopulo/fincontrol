<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Configuracao extends Model
{
    protected $table = 'configuracoes';
    
    protected $fillable = [
        'economia_mensal_programada',
        'limite_cartao_credito',
        'user_id'
    ];

    protected $casts = [
        'economia_mensal_programada' => 'decimal:2',
        'limite_cartao_credito' => 'decimal:2'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Obter ou criar configuração para um usuário
     */
    public static function obterOuCriar($userId)
    {
        return static::firstOrCreate(
            ['user_id' => $userId],
            ['economia_mensal_programada' => 0]
        );
    }
}
