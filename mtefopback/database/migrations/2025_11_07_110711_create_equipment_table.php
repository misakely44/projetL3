<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('equipments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('type', ['Portable','Bureau','Écran','Imprimante','Mobile']);
            $table->enum('status', ['Disponible','Assigné','Maintenance'])->default('Disponible');
            $table->string('serial_number')->unique();
            $table->string('location');
            $table->string('asset_id')->nullable();      // ex: EQ001
            $table->date('warranty_end')->nullable();    // date fin de garantie
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('equipments');
    }
};
