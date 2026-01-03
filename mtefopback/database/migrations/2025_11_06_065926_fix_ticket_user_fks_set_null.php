<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $t) {
            // --- assigned_to ---
            if (!Schema::hasColumn('tickets', 'assigned_to')) {
                // Crée la colonne + FK vers users avec SET NULL
                $t->foreignId('assigned_to')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();
            } else {
                // Supprime l'ancienne contrainte si elle existe (nom généré)
                try { $t->dropForeign(['assigned_to']); } catch (\Throwable $e) {}
                // Force nullable (au cas où c'était NOT NULL)
                $t->unsignedBigInteger('assigned_to')->nullable()->change();
                // Recrée la FK propre vers users(id) avec ON DELETE SET NULL
                $t->foreign('assigned_to')
                  ->references('id')->on('users')
                  ->nullOnDelete();
            }

            // --- resolved_by ---
            if (!Schema::hasColumn('tickets', 'resolved_by')) {
                $t->foreignId('resolved_by')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();
            } else {
                try { $t->dropForeign(['resolved_by']); } catch (\Throwable $e) {}
                $t->unsignedBigInteger('resolved_by')->nullable()->change();
                $t->foreign('resolved_by')
                  ->references('id')->on('users')
                  ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        // On revient à des FKs "restrict" mais on laisse les colonnes NULLables
        // (plus sûr : évite d'échouer si des valeurs NULL existent déjà)
        Schema::table('tickets', function (Blueprint $t) {
            // assigned_to
            if (Schema::hasColumn('tickets', 'assigned_to')) {
                try { $t->dropForeign(['assigned_to']); } catch (\Throwable $e) {}
                // Laisse nullable pour éviter les erreurs lors du down
                $t->unsignedBigInteger('assigned_to')->nullable()->change();
                $t->foreign('assigned_to')
                  ->references('id')->on('users')
                  ->restrictOnDelete();
            }

            // resolved_by
            if (Schema::hasColumn('tickets', 'resolved_by')) {
                try { $t->dropForeign(['resolved_by']); } catch (\Throwable $e) {}
                $t->unsignedBigInteger('resolved_by')->nullable()->change();
                $t->foreign('resolved_by')
                  ->references('id')->on('users')
                  ->restrictOnDelete();
            }
        });
    }
};
