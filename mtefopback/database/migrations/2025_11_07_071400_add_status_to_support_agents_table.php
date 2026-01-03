<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('support_agents', function (Blueprint $t) {
            if (!Schema::hasColumn('support_agents', 'status')) {
                // active = par défaut; inactive = agent désactivé
                $t->enum('status', ['active', 'inactive'])->default('active')->index();
            }
        });
    }

    public function down(): void
    {
        Schema::table('support_agents', function (Blueprint $t) {
            if (Schema::hasColumn('support_agents', 'status')) {
                $t->dropIndex(['status']);
                $t->dropColumn('status');
            }
        });
    }
};
