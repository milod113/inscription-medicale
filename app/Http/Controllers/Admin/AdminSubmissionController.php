<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Corps;
use App\Models\FormField;
use App\Models\Grade;
use App\Models\RegistrationCampaign;
use App\Models\RegistrationAnswer;
use App\Models\RegistrationSubmission;
use App\Models\Service;
use App\Models\SubmissionAgentFieldState;
use App\Models\SubmissionFieldReview;
use App\Notifications\SubmissionStatusUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminSubmissionController extends Controller
{
    public function agentEntryIndex(Request $request)
    {
        $campaignId = $request->integer('campaign');
        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();

        if ($status === '') {
            $status = RegistrationSubmission::STATUS_UNDER_REVIEW;
        }

        $query = RegistrationSubmission::query()
            ->with([
                'campaign:id,title,slug,status',
                'user:id,name,email',
                'answers.field.step:id,title,sort_order',
                'answers.field:id,form_step_id,label,key,type,required,filled_by_agent,data_source,options,sort_order',
                'agentFieldStates:id,registration_submission_id,form_field_id,status,comment,updated_by,completed_at',
            ])
            ->whereHas('answers.field', fn ($builder) => $builder->where('filled_by_agent', true))
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->when($campaignId > 0, fn ($builder) => $builder->where('registration_campaign_id', $campaignId))
            ->when($search !== '', function ($builder) use ($search) {
                $builder->where(function ($nested) use ($search) {
                    $nested->where('id', 'like', '%' . $search . '%')
                        ->orWhereHas('user', fn ($userQuery) => $userQuery
                            ->where('name', 'like', '%' . $search . '%')
                            ->orWhere('email', 'like', '%' . $search . '%'))
                        ->orWhereHas('campaign', fn ($campaignQuery) => $campaignQuery
                            ->where('title', 'like', '%' . $search . '%'));
                });
            });

        return Inertia::render('admin/submissions/agent-entry', [
            'filters' => [
                'campaign' => $campaignId > 0 ? $campaignId : null,
                'search' => $search,
                'status' => $status,
            ],
            'campaigns' => RegistrationCampaign::query()
                ->latest()
                ->get(['id', 'title', 'slug', 'status'])
                ->map(fn (RegistrationCampaign $campaign) => [
                    'id' => $campaign->id,
                    'title' => $campaign->title,
                    'slug' => $campaign->slug,
                    'status' => $campaign->status,
                ]),
            'submissions' => $query
                ->latest()
                ->get()
                ->map(function (RegistrationSubmission $submission) {
                    $agentAnswers = $submission->answers
                        ->filter(fn ($answer) => $answer->field?->filled_by_agent)
                        ->sortBy(fn ($answer) => [
                            $answer->field?->step?->sort_order ?? 9999,
                            $answer->field?->sort_order ?? 9999,
                        ])
                        ->values();
                    $agentStates = $submission->agentFieldStates->keyBy('form_field_id');
                    $agentStatus = $this->deriveSubmissionAgentStatus($agentAnswers, $agentStates);

                    return [
                        'id' => $submission->id,
                        'status' => $submission->status,
                        'agent_status' => $submission->agent_status ?: $agentStatus,
                        'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                        'campaign' => $submission->campaign ? [
                            'id' => $submission->campaign->id,
                            'title' => $submission->campaign->title,
                            'slug' => $submission->campaign->slug,
                            'status' => $submission->campaign->status,
                        ] : null,
                        'user' => $submission->user ? [
                            'id' => $submission->user->id,
                            'name' => $submission->user->name,
                            'email' => $submission->user->email,
                        ] : null,
                        'agent_fields_count' => $agentAnswers->count(),
                        'completed_agent_fields_count' => $agentAnswers
                            ->filter(function ($answer) {
                                $value = $answer->value['value'] ?? null;

                                if (is_array($value)) {
                                    return count($value) > 0;
                                }

                                return filled($value);
                            })
                            ->count(),
                        'blocked_agent_fields_count' => $agentStates
                            ->filter(fn ($state) => $state->status === SubmissionAgentFieldState::STATUS_BLOCKED)
                            ->count(),
                        'agent_fields' => $agentAnswers->map(function ($answer) use ($agentStates) {
                            $state = $agentStates->get($answer->form_field_id);

                            return [
                            'answer_id' => $answer->id,
                            'form_field_id' => $answer->form_field_id,
                            'value' => $answer->value['value'] ?? null,
                            'field' => [
                                'id' => $answer->field->id,
                                'label' => $answer->field->label,
                                'key' => $answer->field->key,
                                'type' => $answer->field->type,
                                'required' => $answer->field->required,
                                'data_source' => $answer->field->data_source ?: FormField::DATA_SOURCE_MANUAL,
                                'options' => $answer->field->options,
                                'step_title' => $answer->field->step?->title,
                            ],
                            'agent_state' => [
                                'status' => $state?->status ?: SubmissionAgentFieldState::STATUS_PENDING,
                                'comment' => $state?->comment,
                                'completed_at' => optional($state?->completed_at)?->toIso8601String(),
                            ],
                        ];
                        }),
                    ];
                }),
        ]);
    }

    public function agentEntryShow(RegistrationSubmission $submission)
    {
        $submission->load([
            'campaign:id,title,slug,status',
            'user:id,name,email',
            'answers.field.step:id,title,sort_order',
            'answers.field:id,form_step_id,label,key,type,required,filled_by_agent,data_source,options,sort_order',
            'agentFieldStates:id,registration_submission_id,form_field_id,status,comment,updated_by,completed_at',
        ]);

        $agentAnswers = $submission->answers
            ->filter(fn ($answer) => $answer->field?->filled_by_agent)
            ->sortBy(fn ($answer) => [
                $answer->field?->step?->sort_order ?? 9999,
                $answer->field?->sort_order ?? 9999,
            ])
            ->values();
        $agentStates = $submission->agentFieldStates->keyBy('form_field_id');
        $isReadOnly = in_array($submission->status, [
            RegistrationSubmission::STATUS_VALIDATED,
            RegistrationSubmission::STATUS_REJECTED,
        ], true);

        return Inertia::render('admin/submissions/agent-entry-fill', [
            'submission' => [
                'id' => $submission->id,
                'status' => $submission->status,
                'agent_status' => $submission->agent_status ?: $this->deriveSubmissionAgentStatus($agentAnswers, $agentStates),
                'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                'agent_note' => $submission->agent_note,
                'agent_completed_at' => optional($submission->agent_completed_at)?->toIso8601String(),
                'campaign' => $submission->campaign ? [
                    'id' => $submission->campaign->id,
                    'title' => $submission->campaign->title,
                    'slug' => $submission->campaign->slug,
                    'status' => $submission->campaign->status,
                ] : null,
                'user' => $submission->user ? [
                    'id' => $submission->user->id,
                    'name' => $submission->user->name,
                    'email' => $submission->user->email,
                ] : null,
                'agent_fields' => $agentAnswers->map(function ($answer) use ($agentStates) {
                    $state = $agentStates->get($answer->form_field_id);

                    return [
                    'answer_id' => $answer->id,
                    'form_field_id' => $answer->form_field_id,
                    'value' => $answer->value['value'] ?? null,
                    'field' => [
                        'id' => $answer->field->id,
                        'label' => $answer->field->label,
                        'key' => $answer->field->key,
                        'type' => $answer->field->type,
                        'required' => $answer->field->required,
                        'data_source' => $answer->field->data_source ?: FormField::DATA_SOURCE_MANUAL,
                        'options' => $answer->field->options,
                        'step_title' => $answer->field->step?->title,
                    ],
                    'agent_state' => [
                        'status' => $state?->status ?: SubmissionAgentFieldState::STATUS_PENDING,
                        'comment' => $state?->comment,
                        'completed_at' => optional($state?->completed_at)?->toIso8601String(),
                    ],
                ];
                }),
            ],
            'agentFieldStatusOptions' => SubmissionAgentFieldState::statusOptions(),
            'isReadOnly' => $isReadOnly,
            'references' => $this->agentEntryReferences(),
        ]);
    }

    public function agentEntryUpdate(Request $request, RegistrationSubmission $submission)
    {
        abort_if(in_array($submission->status, [
            RegistrationSubmission::STATUS_VALIDATED,
            RegistrationSubmission::STATUS_REJECTED,
        ], true), 403, 'Ce dossier est en lecture seule.');

        $answers = $submission->answers()
            ->with('field:id,type,filled_by_agent,data_source,options')
            ->get()
            ->keyBy('form_field_id');

        $fields = FormField::query()
            ->whereIn('id', $answers->keys())
            ->where('filled_by_agent', true)
            ->get()
            ->keyBy('id');

        $validated = $request->validate([
            'agent_values' => ['required', 'array'],
            'field_states' => ['nullable', 'array'],
            'field_states.*.status' => ['nullable', 'in:' . implode(',', SubmissionAgentFieldState::statusOptions())],
            'field_states.*.comment' => ['nullable', 'string', 'max:2000'],
            'agent_note' => ['nullable', 'string', 'max:5000'],
            'complete' => ['nullable', 'boolean'],
        ]);

        DB::transaction(function () use ($request, $submission, $validated, $answers, $fields) {
            foreach ($validated['agent_values'] as $fieldId => $value) {
                $fieldId = (int) $fieldId;

                if (! $fields->has($fieldId) || ! $answers->has($fieldId)) {
                    continue;
                }

                $field = $fields[$fieldId];
                $answer = $answers[$fieldId];
                $allowedOptions = $this->resolveAgentFieldOptions($field);

                $normalizedValue = match ($field->type) {
                    'number' => $value === null || $value === '' ? null : (float) $value,
                    'checkbox' => is_array($value) ? array_values($value) : [],
                    default => $value === '' ? null : $value,
                };

                if (in_array($field->type, ['select', 'radio'], true) && filled($normalizedValue)) {
                    abort_unless(in_array($normalizedValue, $allowedOptions, true), 422);
                }

                if ($field->type === 'checkbox' && is_array($normalizedValue)) {
                    $normalizedValue = array_values(array_filter(
                        $normalizedValue,
                        fn ($item) => in_array($item, $allowedOptions, true)
                    ));
                }

                $answer->update([
                    'value' => ['value' => $normalizedValue],
                ]);
            }

            foreach (($validated['field_states'] ?? []) as $fieldId => $statePayload) {
                $fieldId = (int) $fieldId;

                if (! $fields->has($fieldId)) {
                    continue;
                }

                $status = $statePayload['status'] ?? SubmissionAgentFieldState::STATUS_PENDING;
                $comment = $statePayload['comment'] ?? null;

                SubmissionAgentFieldState::updateOrCreate(
                    [
                        'registration_submission_id' => $submission->id,
                        'form_field_id' => $fieldId,
                    ],
                    [
                        'status' => $status,
                        'comment' => $comment,
                        'updated_by' => $request->user()->id,
                        'completed_at' => $status === SubmissionAgentFieldState::STATUS_COMPLETED
                            ? now()
                            : null,
                    ]
                );
            }

            $submission->load([
                'answers.field',
                'agentFieldStates',
            ]);

            $agentAnswers = $submission->answers->filter(fn ($answer) => $answer->field?->filled_by_agent)->values();
            $agentStates = $submission->agentFieldStates->keyBy('form_field_id');
            $shouldComplete = (bool) ($validated['complete'] ?? false);
            $nextAgentStatus = $this->deriveSubmissionAgentStatus($agentAnswers, $agentStates);

            if ($shouldComplete && ! $this->canCompleteAgentEntry($agentAnswers, $agentStates)) {
                abort(422, 'Tous les champs agent obligatoires doivent etre completes avant de terminer.');
            }

            if ($shouldComplete) {
                $nextAgentStatus = RegistrationSubmission::AGENT_STATUS_COMPLETED;
            }

            $submission->update([
                'agent_status' => $nextAgentStatus,
                'agent_note' => $validated['agent_note'] ?? null,
                'agent_completed_at' => $shouldComplete ? now() : null,
                'agent_completed_by' => $shouldComplete ? $request->user()->id : null,
            ]);
        });

        return back()->with('success', 'Champs RH mis a jour.');
    }

    private function agentEntryReferences(): array
    {
        return [
            'services' => Service::query()
                ->orderBy('name')
                ->get(['id', 'name', 'prime_contagion'])
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'name' => $service->name,
                    'prime_contagion' => (float) $service->prime_contagion,
                ]),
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
        ];
    }

    private function resolveAgentFieldOptions(FormField $field): array
    {
        return match ($field->data_source) {
            FormField::DATA_SOURCE_SERVICES => Service::query()
                ->orderBy('name')
                ->pluck('id')
                ->map(fn ($id) => (string) $id)
                ->all(),
            FormField::DATA_SOURCE_CORPS => Corps::query()
                ->orderBy('name')
                ->pluck('id')
                ->map(fn ($id) => (string) $id)
                ->all(),
            FormField::DATA_SOURCE_GRADES => Grade::query()
                ->orderBy('name')
                ->pluck('id')
                ->map(fn ($id) => (string) $id)
                ->all(),
            default => $field->options ?? [],
        };
    }

    private function deriveSubmissionAgentStatus($agentAnswers, $agentStates): string
    {
        if ($agentAnswers->isEmpty()) {
            return RegistrationSubmission::AGENT_STATUS_PENDING;
        }

        $hasBlocked = false;
        $hasProgress = false;
        $allCompletableRequiredDone = true;

        foreach ($agentAnswers as $answer) {
            $state = $agentStates->get($answer->form_field_id);
            $status = $state?->status ?: SubmissionAgentFieldState::STATUS_PENDING;
            $value = $answer->value['value'] ?? null;
            $hasValue = is_array($value) ? count($value) > 0 : filled($value);

            if ($status === SubmissionAgentFieldState::STATUS_BLOCKED) {
                $hasBlocked = true;
            }

            if ($status !== SubmissionAgentFieldState::STATUS_PENDING || $hasValue) {
                $hasProgress = true;
            }

            if ($answer->field?->required && $status !== SubmissionAgentFieldState::STATUS_COMPLETED) {
                $allCompletableRequiredDone = false;
            }
        }

        if ($hasBlocked) {
            return RegistrationSubmission::AGENT_STATUS_BLOCKED;
        }

        if ($allCompletableRequiredDone) {
            return RegistrationSubmission::AGENT_STATUS_COMPLETED;
        }

        if ($hasProgress) {
            return RegistrationSubmission::AGENT_STATUS_IN_PROGRESS;
        }

        return RegistrationSubmission::AGENT_STATUS_PENDING;
    }

    private function canCompleteAgentEntry($agentAnswers, $agentStates): bool
    {
        foreach ($agentAnswers as $answer) {
            if (! $answer->field?->required) {
                continue;
            }

            $status = $agentStates->get($answer->form_field_id)?->status;

            if ($status !== SubmissionAgentFieldState::STATUS_COMPLETED) {
                return false;
            }
        }

        return true;
    }

    public function index(Request $request)
    {
        $status = $request->string('status')->toString();
        $campaignId = $request->integer('campaign');
        $search = trim($request->string('search')->toString());

        if ($status === '') {
            $status = RegistrationSubmission::STATUS_VALIDATED;
        }

        $query = RegistrationSubmission::query()
            ->with(['campaign:id,title,slug,status', 'user:id,name,email', 'reviewer:id,name'])
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->when($campaignId > 0, fn ($builder) => $builder->where('registration_campaign_id', $campaignId))
            ->when($search !== '', function ($builder) use ($search) {
                $builder->where(function ($nested) use ($search) {
                    $nested->where('id', 'like', '%' . $search . '%')
                        ->orWhereHas('user', fn ($userQuery) => $userQuery
                            ->where('name', 'like', '%' . $search . '%')
                            ->orWhere('email', 'like', '%' . $search . '%'))
                        ->orWhereHas('campaign', fn ($campaignQuery) => $campaignQuery
                            ->where('title', 'like', '%' . $search . '%')
                            ->orWhere('slug', 'like', '%' . $search . '%'));
                });
            });

        if ($request->boolean('export')) {
            return $this->exportStructuredExcel(
                $query
                    ->with([
                        'answers.field.step:id,title,sort_order',
                        'answers.field:id,form_step_id,label,key,type,data_source,options,sort_order',
                    ])
                    ->latest()
                    ->get()
            );
        }

        $submissions = $query
            ->latest()
            ->get()
            ->map(fn (RegistrationSubmission $submission) => [
                'id' => $submission->id,
                'status' => $submission->status,
                'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                'reviewed_at' => optional($submission->reviewed_at)?->toIso8601String(),
                'campaign' => $submission->campaign ? [
                    'id' => $submission->campaign->id,
                    'title' => $submission->campaign->title,
                    'slug' => $submission->campaign->slug,
                    'status' => $submission->campaign->status,
                ] : null,
                'user' => $submission->user ? [
                    'id' => $submission->user->id,
                    'name' => $submission->user->name,
                    'email' => $submission->user->email,
                ] : null,
                'reviewer' => $submission->reviewer ? [
                    'id' => $submission->reviewer->id,
                    'name' => $submission->reviewer->name,
                ] : null,
            ]);

        return Inertia::render('admin/submissions/index', [
            'filters' => [
                'status' => $status,
                'campaign' => $campaignId > 0 ? $campaignId : null,
                'search' => $search,
            ],
            'campaigns' => RegistrationCampaign::query()
                ->latest()
                ->get(['id', 'title', 'slug', 'status'])
                ->map(fn (RegistrationCampaign $campaign) => [
                    'id' => $campaign->id,
                    'title' => $campaign->title,
                    'slug' => $campaign->slug,
                    'status' => $campaign->status,
                ]),
            'submissions' => $submissions,
            'stats' => [
                'total' => RegistrationSubmission::count(),
                'submitted' => RegistrationSubmission::where('status', RegistrationSubmission::STATUS_SUBMITTED)->count(),
                'under_review' => RegistrationSubmission::where('status', RegistrationSubmission::STATUS_UNDER_REVIEW)->count(),
                'needs_correction' => RegistrationSubmission::where('status', RegistrationSubmission::STATUS_NEEDS_CORRECTION)->count(),
                'validated' => RegistrationSubmission::where('status', RegistrationSubmission::STATUS_VALIDATED)->count(),
                'rejected' => RegistrationSubmission::where('status', RegistrationSubmission::STATUS_REJECTED)->count(),
            ],
        ]);
    }

    private function exportStructuredExcel($submissions): StreamedResponse
    {
        $importantFields = $this->resolveImportantExportFields($submissions);
        $referenceLabels = $this->buildExportReferenceLabels($importantFields);
        $headers = [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="inscriptions-valides-structure.xls"',
        ];

        $callback = function () use ($submissions, $importantFields, $referenceLabels) {
            echo '<html><head><meta charset="UTF-8"><style>';
            echo 'body{font-family:Arial,sans-serif;font-size:12px;color:#111827;}';
            echo '.header{text-align:center;margin-bottom:18px;}';
            echo '.header .line{font-weight:700;}';
            echo '.header .sub{font-weight:600;}';
            echo '.card{margin-bottom:28px;border:1px solid #9ca3af;}';
            echo '.card-head{background:#e5e7eb;padding:10px 12px;font-weight:700;}';
            echo '.meta{padding:8px 12px;background:#f9fafb;border-bottom:1px solid #d1d5db;}';
            echo '.meta div{margin-bottom:3px;}';
            echo 'table{width:100%;border-collapse:collapse;}';
            echo 'th,td{border:1px solid #9ca3af;padding:8px;vertical-align:top;}';
            echo 'th{background:#f3f4f6;text-align:left;font-weight:700;}';
            echo '.label{width:35%;font-weight:700;background:#f9fafb;}';
            echo '</style></head><body>';
            echo '<div class="header">';
            echo '<div class="line">RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE</div>';
            echo '<div class="sub">Ministère de la Santé</div>';
            echo '<div class="sub">Centre Hospitalo-Universitaire de Tlemcen</div>';
            echo '<div class="sub">Direction des Ressources Humaines</div>';
            echo '<div class="sub">Sous-direction du Personnel</div>';
            echo '</div>';

            foreach ($submissions as $submission) {
                $answerValues = $submission->answers
                    ->keyBy('form_field_id');
                $rows = $this->buildStructuredExportRows($submission, $importantFields, $answerValues, $referenceLabels);

                echo '<div class="card">';
                echo '<div class="card-head">Dossier validé N° ' . e((string) $submission->id) . '</div>';
                echo '<div class="meta">';
                echo '<div><strong>Campagne :</strong> ' . e($this->normalizeExportText($submission->campaign?->title ?? '')) . '</div>';
                echo '<div><strong>Candidat :</strong> ' . e($this->normalizeExportText($submission->user?->name ?? '')) . '</div>';
                echo '<div><strong>Date de validation :</strong> ' . e(optional($submission->reviewed_at)?->format('d/m/Y H:i') ?? '') . '</div>';
                echo '</div>';
                echo '<table>';
                echo '<thead><tr><th>Champ</th><th>Valeur</th></tr></thead><tbody>';

                foreach ($rows as $row) {
                    echo '<tr>';
                    echo '<td class="label">' . e($this->normalizeExportText($row['label'])) . '</td>';
                    echo '<td>' . e($this->normalizeExportText($row['value'])) . '</td>';
                    echo '</tr>';
                }

                echo '</tbody></table>';
                echo '</div>';
            }
            echo '</body></html>';
        };

        return response()->stream($callback, 200, $headers);
    }

    private function resolveImportantExportFields($submissions): Collection
    {
        return $submissions
            ->flatMap(fn (RegistrationSubmission $submission) => $submission->answers)
            ->filter(fn (RegistrationAnswer $answer) => $answer->field !== null)
            ->map(fn (RegistrationAnswer $answer) => $answer->field)
            ->unique('id')
            ->filter(fn (FormField $field) => $this->isImportantExportField($field))
            ->sortBy(fn (FormField $field) => [
                $field->step?->sort_order ?? 9999,
                $field->sort_order ?? 9999,
                $field->id,
            ])
            ->values();
    }

    private function buildStructuredExportRows(
        RegistrationSubmission $submission,
        Collection $importantFields,
        Collection $answerValues,
        array $referenceLabels
    ): array {
        $rows = [
            ['label' => 'Nom complet', 'value' => $submission->user?->name ?? ''],
            ['label' => 'Adresse email', 'value' => $submission->user?->email ?? ''],
        ];

        foreach ($importantFields as $field) {
            $value = $this->formatExportAnswerValue(
                $answerValues->get($field->id)?->value,
                $field,
                $referenceLabels
            );

            if ($value === '') {
                continue;
            }

            $rows[] = [
                'label' => $field->label,
                'value' => $value,
            ];
        }

        return $rows;
    }

    private function isImportantExportField(FormField $field): bool
    {
        if ($field->filled_by_agent) {
            return false;
        }

        if ($field->required) {
            return true;
        }

        $key = strtolower($field->key ?? '');
        $label = strtolower($field->label ?? '');
        $importantPatterns = [
            'nom',
            'prenom',
            'naissance',
            'lieu',
            'cin',
            'nin',
            'matricule',
            'telephone',
            'mobile',
            'adresse',
            'grade',
            'corps',
            'service',
            'specialite',
            'affectation',
            'sexe',
            'email',
        ];

        foreach ($importantPatterns as $pattern) {
            if (str_contains($key, $pattern) || str_contains($label, $pattern)) {
                return true;
            }
        }

        return false;
    }

    private function buildExportFieldHeader(FormField $field): string
    {
        $stepTitle = $field->step?->title;

        if (filled($stepTitle)) {
            return $stepTitle . ' - ' . $field->label;
        }

        return $field->label;
    }

    private function buildExportReferenceLabels(Collection $fields): array
    {
        $dataSources = $fields
            ->pluck('data_source')
            ->filter()
            ->unique()
            ->values();

        return [
            FormField::DATA_SOURCE_SERVICES => $dataSources->contains(FormField::DATA_SOURCE_SERVICES)
                ? Service::query()->pluck('name', 'id')->mapWithKeys(fn ($name, $id) => [(string) $id => $name])->all()
                : [],
            FormField::DATA_SOURCE_CORPS => $dataSources->contains(FormField::DATA_SOURCE_CORPS)
                ? Corps::query()->pluck('name', 'id')->mapWithKeys(fn ($name, $id) => [(string) $id => $name])->all()
                : [],
            FormField::DATA_SOURCE_GRADES => $dataSources->contains(FormField::DATA_SOURCE_GRADES)
                ? Grade::query()->pluck('name', 'id')->mapWithKeys(fn ($name, $id) => [(string) $id => $name])->all()
                : [],
        ];
    }

    private function formatExportAnswerValue(?array $answerValue, FormField $field, array $referenceLabels): string
    {
        if (! is_array($answerValue) || $answerValue === []) {
            return '';
        }

        if ($field->type === 'file') {
            return (string) ($answerValue['original_name'] ?? $answerValue['path'] ?? '');
        }

        $value = $answerValue['value'] ?? null;

        if (is_array($value)) {
            return collect($value)
                ->map(fn ($item) => $this->formatExportScalarValue($item, $field, $referenceLabels))
                ->filter(fn ($item) => $item !== '')
                ->implode(', ');
        }

        return $this->formatExportScalarValue($value, $field, $referenceLabels);
    }

    private function formatExportScalarValue(mixed $value, FormField $field, array $referenceLabels): string
    {
        if ($value === null) {
            return '';
        }

        if (is_bool($value)) {
            return $value ? 'Oui' : 'Non';
        }

        if (is_scalar($value)) {
            $stringValue = (string) $value;

            if (
                filled($field->data_source) &&
                isset($referenceLabels[$field->data_source][$stringValue])
            ) {
                return $referenceLabels[$field->data_source][$stringValue];
            }

            return $stringValue;
        }

        return json_encode($value, JSON_UNESCAPED_UNICODE) ?: '';
    }

    private function normalizeExportText(mixed $value): string
    {
        $text = (string) ($value ?? '');

        if ($text === '') {
            return '';
        }

        if (! preg_match('/Ã.|Â|â[€˜€™""]|œ|ž/u', $text)) {
            return $text;
        }

        $fixed = @mb_convert_encoding($text, 'UTF-8', 'Windows-1252');

        if (! is_string($fixed) || $fixed === '') {
            return $text;
        }

        return substr_count($fixed, 'Ã') < substr_count($text, 'Ã')
            ? $fixed
            : $text;
    }

    public function show(RegistrationSubmission $submission)
    {
        $submission->load([
            'campaign:id,title,slug,status,starts_at,ends_at',
            'user:id,name,email',
            'reviewer:id,name',
            'answers.field.step:id,title,sort_order',
            'answers.field:id,form_step_id,label,key,type,required,sort_order',
            'fieldReviews.field.step:id,title,sort_order',
            'fieldReviews.field:id,form_step_id,label,key,type,required,sort_order',
        ]);

        $fieldReviews = $submission->fieldReviews->keyBy('form_field_id');
        $isReadOnly = in_array($submission->status, [
            RegistrationSubmission::STATUS_VALIDATED,
            RegistrationSubmission::STATUS_REJECTED,
        ], true);
        $canReopen = $isReadOnly && (bool) request()->user()?->is_super_admin;

        return Inertia::render('admin/submissions/show', [
            'submission' => [
                'id' => $submission->id,
                'status' => $submission->status,
                'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                'reviewed_at' => optional($submission->reviewed_at)?->toIso8601String(),
                'review_comment' => $submission->review_comment,
                'campaign' => $submission->campaign ? [
                    'id' => $submission->campaign->id,
                    'title' => $submission->campaign->title,
                    'slug' => $submission->campaign->slug,
                    'status' => $submission->campaign->status,
                    'starts_at' => optional($submission->campaign->starts_at)?->toIso8601String(),
                    'ends_at' => optional($submission->campaign->ends_at)?->toIso8601String(),
                ] : null,
                'user' => $submission->user ? [
                    'id' => $submission->user->id,
                    'name' => $submission->user->name,
                    'email' => $submission->user->email,
                ] : null,
                'reviewer' => $submission->reviewer ? [
                    'id' => $submission->reviewer->id,
                    'name' => $submission->reviewer->name,
                ] : null,
                'answers' => $submission->answers
                    ->sortBy(fn ($answer) => [
                        $answer->field?->step?->sort_order ?? 9999,
                        $answer->field?->sort_order ?? 9999,
                    ])
                    ->values()
                    ->map(fn ($answer) => [
                        'id' => $answer->id,
                        'value' => $answer->value,
                        'field' => $answer->field ? [
                            'id' => $answer->field->id,
                            'label' => $answer->field->label,
                            'step_title' => $answer->field->step?->title,
                            'step_order' => $answer->field->step?->sort_order,
                            'key' => $answer->field->key,
                            'type' => $answer->field->type,
                            'required' => $answer->field->required,
                        ] : null,
                        'review' => $answer->field && $fieldReviews->has($answer->field->id) ? [
                            'status' => $fieldReviews[$answer->field->id]->status,
                            'comment' => $fieldReviews[$answer->field->id]->comment,
                        ] : null,
                    ]),
            ],
            'statusOptions' => [
                RegistrationSubmission::STATUS_DRAFT,
                RegistrationSubmission::STATUS_SUBMITTED,
                RegistrationSubmission::STATUS_UNDER_REVIEW,
                RegistrationSubmission::STATUS_NEEDS_CORRECTION,
                RegistrationSubmission::STATUS_VALIDATED,
                RegistrationSubmission::STATUS_REJECTED,
            ],
            'isReadOnly' => $isReadOnly,
            'canReopen' => $canReopen,
            'downloadUrl' => route('registrations.submissions.pdf', $submission),
            'fieldReviewStatusOptions' => [
                SubmissionFieldReview::STATUS_OK,
                SubmissionFieldReview::STATUS_MISSING,
                SubmissionFieldReview::STATUS_INCORRECT,
                SubmissionFieldReview::STATUS_COMPLETED_BY_AGENT,
            ],
        ]);
    }

    public function reopen(Request $request, RegistrationSubmission $submission)
    {
        abort_unless($request->user()?->is_super_admin, 403);
        abort_unless(in_array($submission->status, [
            RegistrationSubmission::STATUS_VALIDATED,
            RegistrationSubmission::STATUS_REJECTED,
        ], true), 422);

        $submission->update([
            'status' => RegistrationSubmission::STATUS_UNDER_REVIEW,
        ]);

        return back()->with('success', 'Le dossier a ete reouvert en mode revue.');
    }

    public function update(Request $request, RegistrationSubmission $submission)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'in:' . implode(',', [
                    RegistrationSubmission::STATUS_DRAFT,
                    RegistrationSubmission::STATUS_SUBMITTED,
                    RegistrationSubmission::STATUS_UNDER_REVIEW,
                    RegistrationSubmission::STATUS_NEEDS_CORRECTION,
                    RegistrationSubmission::STATUS_VALIDATED,
                    RegistrationSubmission::STATUS_REJECTED,
                ]),
            ],
            'review_comment' => ['nullable', 'string', 'max:5000'],
            'field_reviews' => ['array'],
            'field_reviews.*.form_field_id' => ['required', 'integer'],
            'field_reviews.*.status' => [
                'nullable',
                'in:' . implode(',', [
                    SubmissionFieldReview::STATUS_OK,
                    SubmissionFieldReview::STATUS_MISSING,
                    SubmissionFieldReview::STATUS_INCORRECT,
                    SubmissionFieldReview::STATUS_COMPLETED_BY_AGENT,
                ]),
            ],
            'field_reviews.*.comment' => ['nullable', 'string', 'max:2000'],
        ]);

        $allowedFieldIds = $submission->answers()
            ->pluck('form_field_id')
            ->all();

        $fieldReviews = collect($validated['field_reviews'] ?? [])
            ->filter(fn (array $review) => in_array($review['form_field_id'], $allowedFieldIds, true));

        $hasAgentFields = $submission->answers()
            ->whereHas('field', fn ($query) => $query->where('filled_by_agent', true))
            ->exists();

        if (
            $hasAgentFields &&
            in_array($validated['status'], [
                RegistrationSubmission::STATUS_UNDER_REVIEW,
                RegistrationSubmission::STATUS_VALIDATED,
            ], true) &&
            $submission->agent_status !== RegistrationSubmission::AGENT_STATUS_COMPLETED
        ) {
            return back()->withErrors([
                'status' => 'La saisie agent doit etre terminee avant de poursuivre la validation du dossier.',
            ]);
        }

        $statusChanged = $submission->status !== $validated['status'];

        DB::transaction(function () use ($request, $submission, $validated, $fieldReviews) {
            $submission->update([
                'status' => $validated['status'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'review_comment' => $validated['review_comment'] ?? null,
            ]);

            foreach ($fieldReviews as $review) {
                $status = $review['status'] ?? null;
                $comment = $review['comment'] ?? null;

                if (! filled($status) && ! filled($comment)) {
                    SubmissionFieldReview::query()
                        ->where('registration_submission_id', $submission->id)
                        ->where('form_field_id', $review['form_field_id'])
                        ->delete();

                    continue;
                }

                SubmissionFieldReview::updateOrCreate(
                    [
                        'registration_submission_id' => $submission->id,
                        'form_field_id' => $review['form_field_id'],
                    ],
                    [
                        'status' => $status ?: SubmissionFieldReview::STATUS_OK,
                        'comment' => $comment,
                    ]
                );
            }
        });

        $submission->load('campaign', 'user');

        if ($statusChanged && $submission->user) {
            $submission->user->notify(new SubmissionStatusUpdated($submission));
        }

        return back()->with('success', 'Dossier mis a jour.');
    }
}
