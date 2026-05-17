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
            if (! Schema::hasColumn('registration_submissions', 'reviewed_by')) {
                $table->foreignId('reviewed_by')
                    ->nullable()
                    ->after('submitted_at')
                    ->constrained('users')
                    ->nullOnDelete();
            }

            if (! Schema::hasColumn('registration_submissions', 'reviewed_at')) {
                $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            }
        });

        $driver = DB::getDriverName();

        if ($driver === 'mysql') {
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
    }

    public function down(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        $driver = DB::getDriverName();

        if ($driver === 'mysql') {
            DB::statement("
                ALTER TABLE registration_submissions
                MODIFY status ENUM(
                    'submitted',
                    'accepted',
                    'rejected'
                ) NOT NULL DEFAULT 'submitted'
            ");
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (Schema::hasColumn('registration_submissions', 'reviewed_by')) {
                $table->dropConstrainedForeignId('reviewed_by');
            }

            if (Schema::hasColumn('registration_submissions', 'reviewed_at')) {
                $table->dropColumn('reviewed_at');
            }
        });
    }
};
