<?php

use App\Models\FormStep;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('form_fields') || ! Schema::hasTable('form_steps')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (! Schema::hasColumn('form_fields', 'form_step_id')) {
                $table->foreignId('form_step_id')
                    ->nullable()
                    ->after('registration_campaign_id')
                    ->constrained('form_steps')
                    ->nullOnDelete();
            }
        });

        $campaignIds = DB::table('form_fields')
            ->select('registration_campaign_id')
            ->distinct()
            ->pluck('registration_campaign_id');

        foreach ($campaignIds as $campaignId) {
            $groups = DB::table('form_fields')
                ->where('registration_campaign_id', $campaignId)
                ->select('step_title', 'step_order')
                ->distinct()
                ->orderBy('step_order')
                ->get();

            foreach ($groups as $group) {
                $title = $group->step_title ?: 'Informations generales';
                $order = $group->step_order ?: 1;

                $step = FormStep::query()->create([
                    'registration_campaign_id' => $campaignId,
                    'title' => $title,
                    'sort_order' => $order,
                ]);

                DB::table('form_fields')
                    ->where('registration_campaign_id', $campaignId)
                    ->where(function ($query) use ($group, $title) {
                        if ($group->step_title === null) {
                            $query->whereNull('step_title');
                        } else {
                            $query->where('step_title', $title);
                        }
                    })
                    ->where('step_order', $order)
                    ->update([
                        'form_step_id' => $step->id,
                    ]);
            }
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('form_fields')) {
            return;
        }

        Schema::table('form_fields', function (Blueprint $table) {
            if (Schema::hasColumn('form_fields', 'form_step_id')) {
                $table->dropConstrainedForeignId('form_step_id');
            }
        });
    }
};
