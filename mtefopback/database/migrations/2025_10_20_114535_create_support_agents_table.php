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
        Schema::create('support_agents', function (Blueprint $table) {
            $table->id();
            $table->string('name');            // ✅ nom complet
            $table->string('email')->nullable(); 
            $table->string('phone')->nullable();
            $table->string('speciality')->nullable(); // ✅ domaine (matériel, réseau, etc.)
            $table->string('status')->default('offline'); // ✅ en ligne / hors ligne
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('support_agents');
    }
};
