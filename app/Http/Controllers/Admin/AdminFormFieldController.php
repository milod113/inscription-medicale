<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FormField;
use App\Models\RegistrationCampaign;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminFormFieldController extends Controller
{
    public function store(Request $request, RegistrationCampaign $campaign)
    {
        $validated = $this->validateField($request, $campaign);

        $campaign->fields()->create($validated);

        return back()->with('success', 'Champ ajoute.');
    }

    public function update(Request $request, FormField $field)
    {
        $validated = $this->validateField($request, $field->campaign, $field);

        $field->update($validated);

        return back()->with('success', 'Champ mis a jour.');
    }

    public function destroy(FormField $field)
    {
        $field->delete();

        return back()->with('success', 'Champ supprime.');
    }

    private function validateField(Request $request, RegistrationCampaign $campaign, ?FormField $field = null): array
    {
        $validated = $request->validate([
            'form_step_id' => [
                'required',
                'integer',
                Rule::exists('form_steps', 'id')->where('registration_campaign_id', $campaign->id),
            ],
            'label' => ['required', 'string', 'max:255'],
            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-zA-Z][a-zA-Z0-9_]*$/',
                Rule::unique('form_fields', 'key')
                    ->ignore($field?->id)
                    ->where('registration_campaign_id', $campaign->id),
            ],
            'type' => [
                'required',
                'in:text,textarea,email,phone,number,date,select,radio,checkbox,file',
            ],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'help_text' => ['nullable', 'string'],
            'required' => ['boolean'],
            'filled_by_agent' => ['boolean'],
            'data_source' => ['nullable', Rule::in(FormField::dataSourceOptions())],
            'options_text' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        $options = collect(preg_split('/\r\n|\r|\n/', $validated['options_text'] ?? ''))
            ->map(fn ($value) => trim($value))
            ->filter()
            ->values()
            ->all();

        $type = $validated['type'];

        unset($validated['options_text']);

        $validated['required'] = $request->boolean('required');
        $validated['filled_by_agent'] = $request->boolean('filled_by_agent');
        $validated['sort_order'] = $validated['sort_order'] ?? 0;
        $validated['data_source'] = $this->normalizeDataSource(
            $type,
            $validated['filled_by_agent'],
            $validated['data_source'] ?? null
        );
        $validated['options'] = $this->resolveFieldOptions(
            $type,
            $validated['data_source'],
            $options
        );
        $validated['step_title'] = null;
        $validated['step_order'] = 1;

        return $validated;
    }

    private function normalizeDataSource(string $type, bool $filledByAgent, ?string $dataSource): ?string
    {
        if ($type !== 'select') {
            return null;
        }

        if (! $filledByAgent) {
            return FormField::DATA_SOURCE_MANUAL;
        }

        return $dataSource ?: FormField::DATA_SOURCE_MANUAL;
    }

    private function resolveFieldOptions(string $type, ?string $dataSource, array $options): ?array
    {
        if (! in_array($type, ['select', 'radio', 'checkbox'], true)) {
            return null;
        }

        if ($type === 'select' && $dataSource && $dataSource !== FormField::DATA_SOURCE_MANUAL) {
            return null;
        }

        return $options;
    }
}
