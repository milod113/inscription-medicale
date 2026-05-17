<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (! Schema::hasColumn('registration_submissions', 'agent_status')) {
                $table->string('agent_status', 50)
                    ->default('pending')
                    ->after('status');
            }

            if (! Schema::hasColumn('registration_submissions', 'agent_note')) {
                $table->text('agent_note')->nullable()->after('review_comment');
            }

            if (! Schema::hasColumn('registration_submissions', 'agent_completed_at')) {
                $table->timestamp('agent_completed_at')->nullable()->after('agent_note');
            }

            if (! Schema::hasColumn('registration_submissions', 'agent_completed_by')) {
                $table->foreignId('agent_completed_by')
                    ->nullable()
                    ->after('agent_completed_at')
                    ->constrained('users')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (Schema::hasColumn('registration_submissions', 'agent_completed_by')) {
                $table->dropConstrainedForeignId('agent_completed_by');
            }

            if (Schema::hasColumn('registration_submissions', 'agent_completed_at')) {
                $table->dropColumn('agent_completed_at');
            }

            if (Schema::hasColumn('registration_submissions', 'agent_note')) {
                $table->dropColumn('agent_note');
            }

            if (Schema::hasColumn('registration_submissions', 'agent_status')) {
                $table->dropColumn('agent_status');
            }
        });
    }
};
