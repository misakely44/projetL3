<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('support_agents', function (Blueprint $table) {
            // 🔑 On ajoute la clé étrangère vers users.id
            // nullable() si tu acceptes des agents pas encore liés à un user
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('support_agents', function (Blueprint $table) {
            // On supprime d'abord la contrainte puis la colonne
            $table->dropForeign(['user_id']);
            $table->dropColumn('user_id');
        });
    }
};
