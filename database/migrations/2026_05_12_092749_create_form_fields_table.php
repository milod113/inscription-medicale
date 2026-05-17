<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('form_fields', function (Blueprint $table) {
            $table->id();

            $table->foreignId('registration_campaign_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('label');
            $table->string('key');
            $table->string('type');

            $table->string('placeholder')->nullable();
            $table->text('help_text')->nullable();

            $table->boolean('required')->default(false);

            $table->json('options')->nullable();

            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->unique(['registration_campaign_id', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('form_fields');
    }
};
