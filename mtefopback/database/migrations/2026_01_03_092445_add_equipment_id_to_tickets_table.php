<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
{
    Schema::table('tickets', function (Blueprint $table) {
        if (!Schema::hasColumn('tickets', 'equipment_id')) {
            $table->foreignId('equipment_id')
                ->nullable()
                ->constrained('equipments')
                ->nullOnDelete();
        }
    });
}

public function down(): void
{
    Schema::table('tickets', function (Blueprint $table) {
        if (Schema::hasColumn('tickets', 'equipment_id')) {
            $table->dropConstrainedForeignId('equipment_id');
        }
    });
}

};
