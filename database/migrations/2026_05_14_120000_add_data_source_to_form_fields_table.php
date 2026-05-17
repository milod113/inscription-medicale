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
            if (! Schema::hasColumn('form_fields', 'data_source')) {
                $table->string('data_source', 50)
                    ->nullable()
                    ->after('filled_by_agent');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('form_fields')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (Schema::hasColumn('form_fields', 'data_source')) {
                $table->dropColumn('data_source');
            }
        });
    }
};
