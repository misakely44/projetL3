<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            // 🆕 ID du matériel concerné
            $table->unsignedBigInteger('equipment_id')->nullable()->after('user_id');

            // 🔗 Clé étrangère vers equipments
            $table->foreign('equipment_id')
                  ->references('id')
                  ->on('equipments')
                  ->nullOnDelete(); // supprime la référence si le matériel est supprimé
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropForeign(['equipment_id']);
            $table->dropColumn('equipment_id');
        });
    }
};
