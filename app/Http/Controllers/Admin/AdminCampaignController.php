<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Corps;
use App\Models\Grade;
use App\Models\FormField;
use App\Models\RegistrationCampaign;
use App\Support\CampaignTemplates;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminCampaignController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/campaigns/index', [
            'campaigns' => RegistrationCampaign::latest()->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/campaigns/create', [
            'templates' => collect(CampaignTemplates::all())->map(fn (array $template) => [
                'key' => $template['key'],
                'label' => $template['label'],
                'description' => $template['description'],
                'steps_count' => count($template['steps'] ?? []),
                'fields_count' => collect($template['steps'] ?? [])->sum(
                    fn (array $step) => count($step['fields'] ?? [])
                ),
            ])->values(),
            'corps' => Corps::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (Corps $corps) => [
                    'id' => $corps->id,
                    'name' => $corps->name,
                ]),
            'grades' => Grade::query()
                ->with('corps:id,name')
                ->orderBy('name')
                ->get(['id', 'name', 'corps_id'])
                ->map(fn (Grade $grade) => [
                    'id' => $grade->id,
                    'name' => $grade->name,
                    'corps_id' => $grade->corps_id,
                    'corps_name' => $grade->corps?->name,
                ]),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'corps_id' => ['required', 'integer', 'exists:corps,id'],
            'grade_id' => ['required', 'integer', 'exists:grades,id'],
            'template_key' => ['nullable', 'string', 'max:100'],
        ]);

        $grade = Grade::query()->findOrFail($validated['grade_id']);

        if ((int) $grade->corps_id !== (int) $validated['corps_id']) {
            return back()->withErrors([
                'grade_id' => 'Le grade selectionne ne correspond pas au corps choisi.',
            ]);
        }

        $validated['slug'] = Str::slug($validated['title']) . '-' . Str::random(6);
        $validated['status'] = 'draft';

        unset($validated['corps_id'], $validated['grade_id']);

        $template = CampaignTemplates::find($request->string('template_key')->toString());

        $campaign = DB::transaction(function () use ($validated, $grade, $template) {
            $campaign = RegistrationCampaign::create($validated);
            $campaign->grades()->sync([$grade->id]);

            if ($template) {
                $this->applyTemplate($campaign, $template);
            }

            return $campaign;
        });

        return redirect()->route('admin.campaigns.edit', $campaign);
    }

    public function edit(RegistrationCampaign $campaign)
    {
        $primaryGrade = $campaign->primaryGrade();

        return Inertia::render('admin/campaigns/edit', [
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'slug' => $campaign->slug,
                'description' => $campaign->description,
                'starts_at' => optional($campaign->starts_at)?->toIso8601String(),
                'ends_at' => optional($campaign->ends_at)?->toIso8601String(),
                'status' => $campaign->status,
                'corps_id' => $primaryGrade?->corps_id,
                'grade_id' => $primaryGrade?->id,
                'steps' => $campaign->steps()
                    ->with(['fields' => fn ($query) => $query->orderBy('sort_order')])
                    ->orderBy('sort_order')
                    ->get()
                    ->map(fn ($step) => [
                        'id' => $step->id,
                        'title' => $step->title,
                        'description' => $step->description,
                        'sort_order' => $step->sort_order,
                        'fields' => $step->fields->map(fn ($field) => [
                            'id' => $field->id,
                            'form_step_id' => $field->form_step_id,
                            'label' => $field->label,
                            'key' => $field->key,
                            'type' => $field->type,
                            'placeholder' => $field->placeholder,
                            'help_text' => $field->help_text,
                            'required' => $field->required,
                            'filled_by_agent' => $field->filled_by_agent,
                            'data_source' => $field->data_source ?: 'manual',
                            'options' => $field->options,
                            'sort_order' => $field->sort_order,
                        ]),
                    ]),
            ],
            'corps' => Corps::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (Corps $corps) => [
                    'id' => $corps->id,
                    'name' => $corps->name,
                ]),
            'grades' => Grade::query()
                ->with('corps:id,name')
                ->orderBy('name')
                ->get(['id', 'name', 'corps_id'])
                ->map(fn (Grade $grade) => [
                    'id' => $grade->id,
                    'name' => $grade->name,
                    'corps_id' => $grade->corps_id,
                    'corps_name' => $grade->corps?->name,
                ]),
        ]);
    }

    public function update(Request $request, RegistrationCampaign $campaign)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'status' => ['required', 'in:draft,published,closed'],
            'corps_id' => ['nullable', 'integer', 'exists:corps,id'],
            'grade_id' => ['nullable', 'integer', 'exists:grades,id'],
        ]);

        $gradeId = $validated['grade_id'] ?? null;
        $corpsId = $validated['corps_id'] ?? null;

        unset($validated['corps_id'], $validated['grade_id']);

        $campaign->update($validated);

        if ($gradeId && $corpsId) {
            $grade = Grade::query()->findOrFail($gradeId);

            if ((int) $grade->corps_id !== (int) $corpsId) {
                return back()->withErrors([
                    'grade_id' => 'Le grade selectionne ne correspond pas au corps choisi.',
                ]);
            }

            $campaign->grades()->sync([$grade->id]);
        }

        return back()->with('success', 'Campagne mise a jour.');
    }

    public function destroy(RegistrationCampaign $campaign)
    {
        $campaign->delete();

        return redirect()->route('admin.campaigns.index');
    }

    private function applyTemplate(RegistrationCampaign $campaign, array $template): void
    {
        foreach (($template['steps'] ?? []) as $stepIndex => $stepData) {
            $step = $campaign->steps()->create([
                'title' => $stepData['title'],
                'description' => $stepData['description'] ?? null,
                'sort_order' => $stepIndex + 1,
            ]);

            foreach (($stepData['fields'] ?? []) as $fieldIndex => $fieldData) {
                $step->fields()->create([
                    'registration_campaign_id' => $campaign->id,
                    'label' => $fieldData['label'],
                    'key' => $fieldData['key'],
                    'type' => $fieldData['type'],
                    'placeholder' => $fieldData['placeholder'] ?? null,
                    'help_text' => $fieldData['help_text'] ?? null,
                    'required' => (bool) ($fieldData['required'] ?? false),
                    'filled_by_agent' => (bool) ($fieldData['filled_by_agent'] ?? false),
                    'data_source' => $fieldData['data_source'] ?? FormField::DATA_SOURCE_MANUAL,
                    'options' => $fieldData['options'] ?? null,
                    'sort_order' => $fieldIndex + 1,
                    'step_title' => null,
                    'step_order' => $stepIndex + 1,
                    'is_active' => true,
                ]);
            }
        }
    }
}
