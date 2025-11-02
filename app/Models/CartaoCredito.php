<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class CartaoCredito extends Model
{
    protected $table = 'cartao_credito';
    
    protected $fillable = [
        'nome_estabelecimento',
        'valor',
        'valor_parcela',
        'data_compra',
        'local',
        'total_parcelas',
        'parcela_atual',
        'categoria',
        'observacoes',
        'eh_compra_planejada',
        'compra_id',
        'user_id'
    ];

    protected $casts = [
        'valor' => 'decimal:2',
        'valor_parcela' => 'decimal:2',
        'data_compra' => 'date',
        'total_parcelas' => 'integer',
        'parcela_atual' => 'integer',
        'eh_compra_planejada' => 'boolean'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function compra(): BelongsTo
    {
        return $this->belongsTo(Compra::class);
    }

    public function parcelas(): HasMany
    {
        return $this->hasMany(CartaoCreditoParcela::class);
    }

    /**
     * Criar parcelas automaticamente
     */
    public function criarParcelas()
    {
        // Deletar parcelas existentes se houver
        $this->parcelas()->delete();

        $valorParcela = $this->valor / $this->total_parcelas;
        $dataBase = Carbon::parse($this->data_compra);

        // Criar parcelas começando do mês seguinte à compra
        for ($i = 1; $i <= $this->total_parcelas; $i++) {
            $dataVencimento = $dataBase->copy()->addMonths($i)->startOfMonth();

            CartaoCreditoParcela::create([
                'cartao_credito_id' => $this->id,
                'numero_parcela' => $i,
                'valor' => $valorParcela,
                'data_vencimento' => $dataVencimento,
                'status' => 'pendente',
                'user_id' => $this->user_id
            ]);
        }
    }

    public static function getCategoriasDisponiveis()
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

    /**
     * Obter total de gastos no cartão no mês atual
     */
    public function scopeDoMesAtual($query)
    {
        return $query->whereMonth('data_compra', now()->month)
                    ->whereYear('data_compra', now()->year);
    }

    /**
     * Obter apenas as compras pagas (já processadas)
     */
    public function scopePagas($query)
    {
        return $query->where('parcela_atual', '>=', 1);
    }
}
