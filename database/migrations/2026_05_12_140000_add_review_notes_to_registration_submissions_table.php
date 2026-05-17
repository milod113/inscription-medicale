<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (! Schema::hasColumn('registration_submissions', 'review_comment')) {
                $table->text('review_comment')->nullable()->after('reviewed_at');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('registration_submissions')) {
            return;
        }

        Schema::table('registration_submissions', function (Blueprint $table) {
            if (Schema::hasColumn('registration_submissions', 'review_comment')) {
                $table->dropColumn('review_comment');
            }
        });
    }
};
