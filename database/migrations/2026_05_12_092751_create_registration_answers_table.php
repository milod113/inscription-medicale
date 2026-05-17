<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_answers', function (Blueprint $table) {
            $table->id();

            $table->foreignId('registration_submission_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('form_field_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->json('value')->nullable();

            $table->timestamps();

            $table->unique([
                'registration_submission_id',
                'form_field_id',
            ], 'submission_field_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_answers');
    }
};
