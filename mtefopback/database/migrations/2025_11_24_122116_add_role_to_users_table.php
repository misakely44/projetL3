<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // ⬇️ On ne crée la colonne QUE si elle n'existe pas déjà
            if (!Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['ADMIN', 'SUPPORT', 'USER'])
                      ->default('USER')
                      ->after('email');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // ⬇️ On la supprime uniquement si elle existe
            if (Schema::hasColumn('users', 'role')) {
                $table->dropColumn('role');
            }
        });
    }
};

