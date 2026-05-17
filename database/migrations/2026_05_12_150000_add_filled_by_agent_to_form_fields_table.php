<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('form_fields')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (! Schema::hasColumn('form_fields', 'filled_by_agent')) {
                $table->boolean('filled_by_agent')
                    ->default(false)
                    ->after('required');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('form_fields')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (Schema::hasColumn('form_fields', 'filled_by_agent')) {
                $table->dropColumn('filled_by_agent');
            }
        });
    }
};
