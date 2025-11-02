<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function contas(): HasMany
    {
        return $this->hasMany(Conta::class);
    }

    public function salarios(): HasMany
    {
        return $this->hasMany(Salario::class);
    }

    public function receitasExtras(): HasMany
    {
        return $this->hasMany(ReceitaExtra::class);
    }

    public function compras(): HasMany
    {
        return $this->hasMany(Compra::class);
    }

    public function cartaoCredito(): HasMany
    {
        return $this->hasMany(CartaoCredito::class);
    }

    public function configuracao(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Configuracao::class);
    }
}
