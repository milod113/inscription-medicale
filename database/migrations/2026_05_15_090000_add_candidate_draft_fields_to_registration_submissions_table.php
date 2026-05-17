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
            if (! Schema::hasColumn('registration_submissions', 'current_step_index')) {
                $table->unsignedInteger('current_step_index')
                    ->default(0)
                    ->after('agent_status');
            }

            if (! Schema::hasColumn('registration_submissions', 'last_saved_at')) {
                $table->timestamp('last_saved_at')
                    ->nullable()
                    ->after('submitted_at');
            }

            if (! Schema::hasColumn('registration_submissions', 'correction_requested_at')) {
                $table->timestamp('correction_requested_at')
                    ->nullable()
                    ->after('review_comment');
            }
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement("
                ALTER TABLE registration_submissions
                MODIFY status ENUM(
                    'draft',
                    'submitted',
                    'under_review',
                    'needs_correction',
                    'validated',
                    'rejected'
                ) NOT NULL DEFAULT 'draft'
            ");
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        if (DB::getDriverName() === 'mysql') {
            DB::statement("
                ALTER TABLE registration_submissions
                MODIFY status ENUM(
                    'submitted',
                    'under_review',
                    'needs_correction',
                    'validated',
                    'rejected'
                ) NOT NULL DEFAULT 'submitted'
            ");
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (Schema::hasColumn('registration_submissions', 'correction_requested_at')) {
                $table->dropColumn('correction_requested_at');
            }

            if (Schema::hasColumn('registration_submissions', 'last_saved_at')) {
                $table->dropColumn('last_saved_at');
            }

            if (Schema::hasColumn('registration_submissions', 'current_step_index')) {
                $table->dropColumn('current_step_index');
            }
        });
    }
};
