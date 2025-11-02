<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Salario extends Model
{
    protected $fillable = [
        'nome_pessoa',
        'valor',
        'user_id'
    ];

    protected $casts = [
        'valor' => 'decimal:2'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
