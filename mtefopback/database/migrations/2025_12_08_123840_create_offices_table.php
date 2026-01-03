<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('offices')) {
            Schema::create('offices', function (Blueprint $table) {
                $table->id();
                $table->string('code', 50)->unique();  // ex: P02, P506
                $table->string('label', 255);          // ex: Service des archives...
                $table->timestamps();
            });
        } else {
            // Si la table existe déjà, on s'assure que les colonnes sont bien là
            Schema::table('offices', function (Blueprint $table) {
                if (!Schema::hasColumn('offices', 'code')) {
                    $table->string('code', 50)->unique()->after('id');
                }
                if (!Schema::hasColumn('offices', 'label')) {
                    $table->string('label', 255)->after('code');
                }
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('offices');
    }
};
