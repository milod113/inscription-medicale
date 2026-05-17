<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
 Schema::create('campaign_grade', function (Blueprint $table) {
            $table->id();
            $table->foreignId('registration_campaign_id')->constrained()->cascadeOnDelete();
            $table->foreignId('grade_id')->constrained()->cascadeOnDelete();
            
            $table->timestamps();
            
            // Un grade ne peut être ajouté qu'une seule fois à une même campagne
            $table->unique(['registration_campaign_id', 'grade_id'], 'camp_grade_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('campaign_grade');
    }
};
