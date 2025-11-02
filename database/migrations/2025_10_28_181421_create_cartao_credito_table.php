<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cartao_credito', function (Blueprint $table) {
            $table->id();
            $table->string('nome_estabelecimento');
            $table->decimal('valor', 10, 2);
            $table->decimal('valor_parcela', 10, 2); // Valor de cada parcela
            $table->date('data_compra');
            $table->string('local')->nullable(); // Local/endereço
            $table->integer('total_parcelas')->default(1);
            $table->integer('parcela_atual')->default(1);
            $table->string('categoria')->nullable(); // Alimentação, Transporte, etc
            $table->text('observacoes')->nullable();
            $table->boolean('eh_compra_planejada')->default(false); // Se veio de uma compra planejada
            $table->foreignId('compra_id')->nullable()->constrained('compras')->onDelete('set null');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cartao_credito');
    }
};
