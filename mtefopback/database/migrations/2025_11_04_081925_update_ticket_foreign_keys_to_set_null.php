<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // ---------- Harmoniser types + nullability ----------
        if (Schema::hasTable('tickets')) {
            // assigned_to
            if (Schema::hasColumn('tickets', 'assigned_to')) {
                if (DB::getDriverName() === 'pgsql') {
                    // Cast explicite requis sur PostgreSQL
                    DB::statement('ALTER TABLE tickets ALTER COLUMN assigned_to TYPE BIGINT USING assigned_to::bigint');
                    DB::statement('ALTER TABLE tickets ALTER COLUMN assigned_to DROP NOT NULL');
                } else {
                    Schema::table('tickets', function (Blueprint $table) {
                        try { $table->unsignedBigInteger('assigned_to')->nullable()->change(); } catch (\Throwable $e) {}
                    });
                }
            }

            // resolved_by (si présent)
            if (Schema::hasColumn('tickets', 'resolved_by')) {
                if (DB::getDriverName() === 'pgsql') {
                    DB::statement('ALTER TABLE tickets ALTER COLUMN resolved_by TYPE BIGINT USING resolved_by::bigint');
                    DB::statement('ALTER TABLE tickets ALTER COLUMN resolved_by DROP NOT NULL');
                } else {
                    Schema::table('tickets', function (Blueprint $table) {
                        try { $table->unsignedBigInteger('resolved_by')->nullable()->change(); } catch (\Throwable $e) {}
                    });
                }
            }
        }

        // ---------- Drop des contraintes existantes, robustes ----------
        if (DB::getDriverName() === 'pgsql') {
            // Sur PG, on ne connaît pas forcément le nom exact => IF EXISTS
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_assigned_to_foreign');
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_resolved_by_foreign');

            // Au cas où les noms auraient été générés différemment (par ex. sans "tickets_")
            // -> Essais supplémentaires non bloquants
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS assigned_to_foreign');
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS resolved_by_foreign');
        } else {
            // MySQL/SQLite: on tente via Schema helpers, silencieux en cas d'absence
            Schema::table('tickets', function (Blueprint $table) {
                try { $table->dropForeign(['assigned_to']); } catch (\Throwable $e) {}
                try { $table->dropForeign(['resolved_by']); } catch (\Throwable $e) {}
            });
        }

        // ---------- Recréation des FKs avec ON DELETE SET NULL ----------
        Schema::table('tickets', function (Blueprint $table) {
            if (Schema::hasColumn('tickets', 'assigned_to')) {
                try {
                    $table->foreign('assigned_to')
                          ->references('id')->on('support_agents')
                          ->nullOnDelete(); // ON DELETE SET NULL
                } catch (\Throwable $e) {}
            }
            if (Schema::hasColumn('tickets', 'resolved_by')) {
                try {
                    $table->foreign('resolved_by')
                          ->references('id')->on('support_agents')
                          ->nullOnDelete();
                } catch (\Throwable $e) {}
            }
        });
    }

    public function down(): void
    {
        // Optionnel: rollback selon ton ancien état si nécessaire
    }
};
