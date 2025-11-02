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
        Schema::create('cartao_credito_parcelas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cartao_credito_id')->constrained('cartao_credito')->onDelete('cascade');
            $table->integer('numero_parcela'); // 1, 2, 3...
            $table->decimal('valor', 10, 2);
            $table->date('data_vencimento'); // Data de vencimento desta parcela
            $table->enum('status', ['pendente', 'paga'])->default('pendente');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cartao_credito_parcelas');
    }
};
