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
            if (! Schema::hasColumn('form_fields', 'step_title')) {
                $table->string('step_title')
                    ->nullable()
                    ->after('label');
            }

            if (! Schema::hasColumn('form_fields', 'step_order')) {
                $table->integer('step_order')
                    ->default(1)
                    ->after('sort_order');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('form_fields')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (Schema::hasColumn('form_fields', 'step_order')) {
                $table->dropColumn('step_order');
            }

            if (Schema::hasColumn('form_fields', 'step_title')) {
                $table->dropColumn('step_title');
            }
        });
    }
};
