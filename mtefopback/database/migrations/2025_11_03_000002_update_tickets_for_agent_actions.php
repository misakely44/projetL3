<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('tickets', function (Blueprint $t) {
            if (!Schema::hasColumn('tickets','assigned_to')) {
                $t->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('tickets','resolved_by')) {
                $t->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('tickets','resolved_at')) {
                $t->timestamp('resolved_at')->nullable();
            }
            if (!Schema::hasColumn('tickets','resolution_status')) {
                $t->enum('resolution_status', ['pending','done','part_needed'])->default('pending');
            }
            if (!Schema::hasColumn('tickets','resolution_note')) {
                $t->text('resolution_note')->nullable();
            }
            if (!Schema::hasColumn('tickets','part_needed')) {
                $t->boolean('part_needed')->default(false);
            }
            if (!Schema::hasColumn('tickets','part_request_items')) {
                $t->json('part_request_items')->nullable();
            }
            if (!Schema::hasColumn('tickets','part_request_note')) {
                $t->text('part_request_note')->nullable();
            }
        });
    }

    public function down(): void {
        Schema::table('tickets', function (Blueprint $t) {
            $t->dropColumn([
                'assigned_to','resolved_by','resolved_at',
                'resolution_status','resolution_note',
                'part_needed','part_request_items','part_request_note'
            ]);
        });
    }
};
