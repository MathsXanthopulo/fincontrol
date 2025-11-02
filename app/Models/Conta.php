<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Conta extends Model
{
    protected $fillable = [
        'descricao',
        'empresa_pessoa',
        'valor',
        'data_vencimento',
        'status',
        'eh_parcelada',
        'total_parcelas',
        'parcela_atual',
        'categoria',
        'observacoes',
        'user_id'
    ];

    protected $casts = [
        'data_vencimento' => 'date',
        'valor' => 'decimal:2',
        'eh_parcelada' => 'boolean',
        'total_parcelas' => 'integer',
        'parcela_atual' => 'integer'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeDoMesAtual($query)
    {
        return $query->whereMonth('data_vencimento', now()->month)
                    ->whereYear('data_vencimento', now()->year);
    }

    public function scopeDoMesAnterior($query)
    {
        return $query->whereMonth('data_vencimento', now()->subMonth()->month)
                    ->whereYear('data_vencimento', now()->subMonth()->year);
    }

    public function scopePagas($query)
    {
        return $query->where('status', 'pago');
    }

    public function scopeEmAberto($query)
    {
        return $query->where('status', 'em_aberto');
    }

    public function scopePorCategoria($query, $categoria)
    {
        return $query->where('categoria', $categoria);
    }

    public function scopeParceladas($query)
    {
        return $query->where('eh_parcelada', true);
    }

    public function scopeNaoParceladas($query)
    {
        return $query->where('eh_parcelada', false);
    }

    public function scopePorEmpresa($query, $empresa)
    {
        return $query->where('empresa_pessoa', 'like', "%{$empresa}%");
    }

    public function getDescricaoCompletaAttribute()
    {
        $descricao = $this->descricao;
        
        if ($this->empresa_pessoa) {
            $descricao .= " - {$this->empresa_pessoa}";
        }
        
        if ($this->eh_parcelada && $this->total_parcelas) {
            $descricao .= " ({$this->parcela_atual}/{$this->total_parcelas})";
        }
        
        return $descricao;
    }

    public function getCategoriasDisponiveis()
    {
        return [
            'Alimentação',
            'Transporte',
            'Moradia',
            'Saúde',
            'Educação',
            'Lazer',
            'Compras',
            'Serviços',
            'Outros'
        ];
    }
}
