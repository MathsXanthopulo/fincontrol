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
        Schema::table('contas', function (Blueprint $table) {
            $table->string('empresa_pessoa')->nullable()->after('descricao');
            $table->boolean('eh_parcelada')->default(false)->after('status');
            $table->integer('total_parcelas')->nullable()->after('eh_parcelada');
            $table->integer('parcela_atual')->nullable()->after('total_parcelas');
            $table->string('categoria')->nullable()->after('parcela_atual');
            $table->text('observacoes')->nullable()->after('categoria');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contas', function (Blueprint $table) {
            $table->dropColumn([
                'empresa_pessoa',
                'eh_parcelada',
                'total_parcelas',
                'parcela_atual',
                'categoria',
                'observacoes'
            ]);
        });
    }
};
