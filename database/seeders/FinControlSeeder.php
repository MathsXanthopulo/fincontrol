<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Conta;
use App\Models\Salario;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class FinControlSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Criar usuário de exemplo
        $user = User::create([
            'name' => 'Usuário FinControl',
            'email' => 'user@fincontrol.com',
            'password' => Hash::make('password'),
            'email_verified_at' => now(),
        ]);

        // Criar salários de exemplo
        Salario::create([
            'user_id' => $user->id,
            'nome_pessoa' => 'Mateus',
            'valor' => 5000.00,
        ]);

        Salario::create([
            'user_id' => $user->id,
            'nome_pessoa' => 'Annie',
            'valor' => 4500.00,
        ]);

        // Criar contas de exemplo para o mês atual
        $mesAtual = Carbon::now();
        
        $contasExemplo = [
            ['descricao' => 'Aluguel', 'valor' => 1200.00, 'status' => 'pago'],
            ['descricao' => 'Energia Elétrica', 'valor' => 150.00, 'status' => 'pago'],
            ['descricao' => 'Água', 'valor' => 80.00, 'status' => 'em_aberto'],
            ['descricao' => 'Internet', 'valor' => 100.00, 'status' => 'em_aberto'],
            ['descricao' => 'Supermercado', 'valor' => 400.00, 'status' => 'pago'],
            ['descricao' => 'Combustível', 'valor' => 300.00, 'status' => 'em_aberto'],
            ['descricao' => 'Plano de Saúde', 'valor' => 250.00, 'status' => 'pago'],
        ];

        foreach ($contasExemplo as $conta) {
            Conta::create([
                'user_id' => $user->id,
                'descricao' => $conta['descricao'],
                'valor' => $conta['valor'],
                'data_vencimento' => $mesAtual->copy()->day(rand(1, 28)),
                'status' => $conta['status'],
            ]);
        }

        // Criar algumas contas do mês anterior para comparação
        $mesAnterior = Carbon::now()->subMonth();
        
        $contasMesAnterior = [
            ['descricao' => 'Aluguel', 'valor' => 1200.00],
            ['descricao' => 'Energia Elétrica', 'valor' => 180.00],
            ['descricao' => 'Água', 'valor' => 75.00],
            ['descricao' => 'Internet', 'valor' => 100.00],
            ['descricao' => 'Supermercado', 'valor' => 450.00],
            ['descricao' => 'Combustível', 'valor' => 280.00],
            ['descricao' => 'Plano de Saúde', 'valor' => 250.00],
        ];

        foreach ($contasMesAnterior as $conta) {
            Conta::create([
                'user_id' => $user->id,
                'descricao' => $conta['descricao'],
                'valor' => $conta['valor'],
                'data_vencimento' => $mesAnterior->copy()->day(rand(1, 28)),
                'status' => 'pago',
            ]);
        }

        $this->command->info('Dados de exemplo criados com sucesso!');
        $this->command->info('Usuário: user@fincontrol.com');
        $this->command->info('Senha: password');
    }
}
