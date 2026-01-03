<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Exécuter la migration.
     */
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();

            // 🧾 Informations de base
            $table->string('title');
            $table->text('description')->nullable();

            // 🗂️ Classification
            $table->string('category')->nullable();

            // ⚠️ Priorité (check PostgreSQL)
            $table->string('priority')
                ->default('medium')
                ->check("priority IN ('low', 'medium', 'high', 'urgent')");

            // ✅ Statut
            $table->string('status')
                ->default('open')
                ->check("status IN ('open', 'in_progress', 'resolved', 'closed')");

            // 👤 Demandeur
            $table->string('requester_name')->nullable();

            // ✅ Lieu de travail
            $table->string('location')->nullable();

            // 🏢 Contexte administratif
            $table->string('department')->nullable();

            // ✅ 🔥 Bon type pour l'assignation technicien
            $table->unsignedBigInteger('assigned_to')->nullable()->after('department');

            // Utilisateur ayant résolu le ticket
            $table->string('resolved_by')->nullable();
            $table->timestamp('resolved_at')->nullable();

            // ⏰ Suivi
            $table->timestamps();
        });
    }

    /**
     * Annuler la migration.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
