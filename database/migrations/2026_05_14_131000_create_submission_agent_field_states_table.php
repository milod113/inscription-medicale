<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('submission_agent_field_states', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_submission_id')
                ->constrained('registration_submissions')
                ->cascadeOnDelete();
            $table->foreignId('form_field_id')
                ->constrained('form_fields')
                ->cascadeOnDelete();
            $table->string('status', 50)->default('pending');
            $table->text('comment')->nullable();
            $table->foreignId('updated_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(
                ['registration_submission_id', 'form_field_id'],
                'submission_agent_field_state_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submission_agent_field_states');
    }
};
