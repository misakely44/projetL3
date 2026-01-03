<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('equipments', function (Blueprint $table) {
            // 🆕 champ département saisi manuellement
            $table->string('department_name')->nullable()->after('location');

            $table->string('model')->nullable()->after('name');         // ex: Dell OptiPlex 7090
            $table->string('cpu')->nullable()->after('model');          // ex: Intel Core i7-11700
            $table->string('ram')->nullable()->after('cpu');            // ex: 16 GB
            $table->string('storage')->nullable()->after('ram');        // ex: 512 GB SSD
            $table->string('ip_address')->nullable()->after('location');// ex: 192.168.1.101
        });
    }

    public function down(): void
    {
        Schema::table('equipments', function (Blueprint $table) {
            $table->dropColumn(['department_name', 'model', 'cpu', 'ram', 'storage', 'ip_address']);
        });
    }
};
