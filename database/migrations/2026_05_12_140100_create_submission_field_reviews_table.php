<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('submission_field_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_submission_id')
                ->constrained('registration_submissions')
                ->cascadeOnDelete();
            $table->foreignId('form_field_id')
                ->constrained('form_fields')
                ->cascadeOnDelete();
            $table->enum('status', ['ok', 'missing', 'incorrect', 'completed_by_agent'])
                ->default('ok');
            $table->text('comment')->nullable();
            $table->timestamps();

            $table->unique(
                ['registration_submission_id', 'form_field_id'],
                'submission_field_review_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submission_field_reviews');
    }
};
