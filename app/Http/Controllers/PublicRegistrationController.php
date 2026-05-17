<?php

namespace App\Http\Controllers;

use App\Models\RegistrationAnswer;
use App\Models\RegistrationCampaign;
use App\Models\RegistrationSubmission;
use App\Models\SubmissionFieldReview;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class PublicRegistrationController extends Controller
{
    public function show(RegistrationCampaign $campaign)
    {
        abort_unless($campaign->isOpen(), 404);

        $submission = null;

        if (auth()->check()) {
            $submission = RegistrationSubmission::query()
                ->with([
                    'answers.field:id,key,type,filled_by_agent',
                ])
                ->where('registration_campaign_id', $campaign->id)
                ->where('user_id', auth()->id())
                ->latest()
                ->first();
        }

        $canEdit = ! $submission || in_array($submission->status, [
            RegistrationSubmission::STATUS_DRAFT,
            RegistrationSubmission::STATUS_NEEDS_CORRECTION,
        ], true);

        if ($submission && ! $canEdit) {
            return redirect()->route('registrations.submissions.show', $submission);
        }

        return Inertia::render('registrations/show', [
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'slug' => $campaign->slug,
                'description' => $campaign->description,
                'steps' => $campaign->steps()
                    ->with(['fields' => fn ($query) => $query
                        ->where('is_active', true)
                        ->where('filled_by_agent', false)
                        ->orderBy('sort_order')])
                    ->orderBy('sort_order')
                    ->get()
                    ->map(fn ($step) => [
                        'id' => $step->id,
                        'title' => $step->title,
                        'description' => $step->description,
                        'sort_order' => $step->sort_order,
                        'fields' => $step->fields->map(fn ($field) => [
                            'id' => $field->id,
                            'label' => $field->label,
                            'key' => $field->key,
                            'type' => $field->type,
                            'placeholder' => $field->placeholder,
                            'help_text' => $field->help_text,
                            'required' => $field->required,
                            'options' => $field->options,
                        ]),
                    ]),
            ],
            'draftSubmission' => $submission ? [
                'id' => $submission->id,
                'status' => $submission->status,
                'current_step_index' => $submission->current_step_index ?? 0,
                'last_saved_at' => optional($submission->last_saved_at)?->toIso8601String(),
                'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                'review_comment' => $submission->review_comment,
                'answers' => $submission->answers
                    ->filter(fn ($answer) => ! $answer->field?->filled_by_agent)
                    ->mapWithKeys(fn ($answer) => [
                        $answer->field?->key => $answer->field?->type === 'file'
                            ? [
                                'path' => $answer->value['path'] ?? null,
                                'original_name' => $answer->value['original_name'] ?? null,
                            ]
                            : ($answer->value['value'] ?? null),
                    ]),
            ] : null,
            'canEdit' => $canEdit,
        ]);
    }

    public function submissionShow(Request $request, RegistrationSubmission $submission)
    {
        abort_unless($submission->user_id === $request->user()->id, 403);

        $submission->load([
            'campaign:id,title,slug,status,starts_at,ends_at',
            'reviewer:id,name',
            'answers.field.step:id,title,sort_order',
            'answers.field:id,form_step_id,label,key,type,required,sort_order',
            'fieldReviews.field:id,label,key,type,required,sort_order',
        ]);

        $fieldReviews = $submission->fieldReviews->keyBy('form_field_id');

        return Inertia::render('registrations/submission-show', [
            'submission' => [
                'id' => $submission->id,
                'status' => $submission->status,
                'current_step_index' => $submission->current_step_index,
                'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                'last_saved_at' => optional($submission->last_saved_at)?->toIso8601String(),
                'reviewed_at' => optional($submission->reviewed_at)?->toIso8601String(),
                'review_comment' => $submission->review_comment,
                'correction_requested_at' => optional($submission->correction_requested_at)?->toIso8601String(),
                'campaign' => $submission->campaign ? [
                    'id' => $submission->campaign->id,
                    'title' => $submission->campaign->title,
                    'slug' => $submission->campaign->slug,
                    'status' => $submission->campaign->status,
                    'starts_at' => optional($submission->campaign->starts_at)?->toIso8601String(),
                    'ends_at' => optional($submission->campaign->ends_at)?->toIso8601String(),
                ] : null,
                'reviewer' => $submission->reviewer ? [
                    'id' => $submission->reviewer->id,
                    'name' => $submission->reviewer->name,
                ] : null,
                'review_stats' => [
                    'missing' => $submission->fieldReviews
                        ->where('status', SubmissionFieldReview::STATUS_MISSING)
                        ->count(),
                    'incorrect' => $submission->fieldReviews
                        ->where('status', SubmissionFieldReview::STATUS_INCORRECT)
                        ->count(),
                    'completed_by_agent' => $submission->fieldReviews
                        ->where('status', SubmissionFieldReview::STATUS_COMPLETED_BY_AGENT)
                        ->count(),
                ],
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
            'canEdit' => in_array($submission->status, [
                RegistrationSubmission::STATUS_DRAFT,
                RegistrationSubmission::STATUS_NEEDS_CORRECTION,
            ], true),
        ]);
    }

    public function submissionPdf(Request $request, RegistrationSubmission $submission)
    {
        abort_unless(
            $submission->user_id === $request->user()->id || $request->user()->is_admin,
            403,
        );

        $submission->load([
            'campaign:id,title,slug,status,starts_at,ends_at',
            'user:id,name,email',
            'answers.field.step:id,title,sort_order',
            'answers.field:id,form_step_id,label,key,type,required,sort_order',
        ]);

        $groupedAnswers = $submission->answers
            ->sortBy(fn ($answer) => [
                $answer->field?->step?->sort_order ?? 9999,
                $answer->field?->sort_order ?? 9999,
            ])
            ->groupBy(fn ($answer) => $answer->field?->step?->title ?? 'Informations');

        $qrUrl = route('admin.submissions.show', $submission);
        $qrCode = base64_encode(
            QrCode::format('svg')->size(180)->margin(1)->generate($qrUrl)
        );

        $pdf = Pdf::loadView('pdf.registration-submission', [
            'submission' => $submission,
            'groupedAnswers' => $groupedAnswers,
            'qrUrl' => $qrUrl,
            'qrCode' => $qrCode,
        ])->setPaper('a4');

        return $pdf->download(
            'inscription-' . $submission->id . '-' . ($submission->campaign->slug ?? 'concours') . '.pdf'
        );
    }

    public function store(Request $request, RegistrationCampaign $campaign)
    {
        abort_unless($campaign->isOpen(), 404);

        $fields = $campaign->fields()
            ->where('is_active', true)
            ->whereNotNull('form_step_id')
            ->join('form_steps', 'form_steps.id', '=', 'form_fields.form_step_id')
            ->orderBy('form_steps.sort_order')
            ->orderBy('form_fields.sort_order')
            ->select('form_fields.*')
            ->get();

        $rules = [];

        foreach ($fields as $field) {
            if ($field->filled_by_agent) {
                continue;
            }

            $isDraft = $request->input('mode') === 'draft';
            $fieldRules = [$isDraft ? 'nullable' : ($field->required ? 'required' : 'nullable')];

            match ($field->type) {
                'text', 'phone' => $fieldRules[] = 'string',
                'textarea' => $fieldRules[] = 'string',
                'email' => $fieldRules[] = 'email',
                'number' => $fieldRules[] = 'numeric',
                'date' => $fieldRules[] = 'date',
                'file' => $fieldRules[] = 'file',
                default => null,
            };

            if (in_array($field->type, ['text', 'phone'], true)) {
                $fieldRules[] = 'max:255';
            }

            if ($field->type === 'textarea') {
                $fieldRules[] = 'max:5000';
            }

            if ($field->type === 'file') {
                $fieldRules[] = 'max:5120';
                $fieldRules[] = 'mimes:pdf,jpg,jpeg,png';
            }

            if (in_array($field->type, ['select', 'radio'], true)) {
                $fieldRules[] = Rule::in($field->options ?? []);
            }

            if ($field->type === 'checkbox') {
                $fieldRules[] = 'array';

                if ($field->required) {
                    $fieldRules[] = 'min:1';
                }

                $rules[$field->key . '.*'] = [
                    Rule::in($field->options ?? []),
                ];
            }

            $rules[$field->key] = $fieldRules;
        }

        $mode = $request->input('mode') === 'draft' ? 'draft' : 'submit';
        $currentStepIndex = max(0, (int) $request->input('current_step_index', 0));
        $validated = $request->validate(array_merge($rules, [
            'mode' => ['nullable', 'in:draft,submit'],
            'current_step_index' => ['nullable', 'integer', 'min:0'],
        ]));

        $submission = DB::transaction(function () use ($campaign, $fields, $request, $validated, $mode, $currentStepIndex) {
            $campaignGrade = $campaign->primaryGrade();
            $submission = RegistrationSubmission::query()
                ->where('registration_campaign_id', $campaign->id)
                ->where('user_id', auth()->id())
                ->latest()
                ->first();

            if ($submission && ! in_array($submission->status, [
                RegistrationSubmission::STATUS_DRAFT,
                RegistrationSubmission::STATUS_NEEDS_CORRECTION,
            ], true)) {
                abort(403, 'Cette candidature est verrouillee.');
            }

            if (! $submission) {
                $submission = RegistrationSubmission::create([
                    'registration_campaign_id' => $campaign->id,
                    'user_id' => auth()->id(),
                    'status' => RegistrationSubmission::STATUS_DRAFT,
                    'current_step_index' => 0,
                ]);
            }

            $existingAnswers = $submission->answers()->get()->keyBy('form_field_id');

            $submission->update([
                'status' => $mode === 'draft'
                    ? RegistrationSubmission::STATUS_DRAFT
                    : RegistrationSubmission::STATUS_SUBMITTED,
                'submitted_at' => $mode === 'submit' ? now() : $submission->submitted_at,
                'last_saved_at' => now(),
                'current_step_index' => $currentStepIndex,
                'correction_requested_at' => $mode === 'submit' ? null : $submission->correction_requested_at,
            ]);

            foreach ($fields as $field) {
                $answerValue = null;

                if ($field->filled_by_agent) {
                    $defaultValue = match ($field->key) {
                        'corps_id' => $campaignGrade?->corps_id,
                        'grade_id' => $campaignGrade?->id,
                        default => null,
                    };

                    $answerValue = $defaultValue !== null
                        ? ['value' => $defaultValue]
                        : null;
                } elseif ($field->type === 'file') {
                    if ($request->hasFile($field->key)) {
                        $file = $request->file($field->key);
                        $path = $file->store('registration-documents', 'public');

                        $answerValue = [
                            'path' => $path,
                            'disk' => 'public',
                            'original_name' => $file->getClientOriginalName(),
                        ];
                    } else {
                        $answerValue = $existingAnswers->get($field->id)?->value;
                    }
                } else {
                    $answerValue = [
                        'value' => array_key_exists($field->key, $validated)
                            ? $validated[$field->key]
                            : ($existingAnswers->get($field->id)?->value['value'] ?? null),
                    ];
                }

                RegistrationAnswer::updateOrCreate(
                    [
                        'registration_submission_id' => $submission->id,
                        'form_field_id' => $field->id,
                    ],
                    [
                        'value' => $answerValue,
                    ]
                );
            }

            return $submission;
        });

        return redirect()
            ->route(
                $mode === 'draft' ? 'registrations.show' : 'registrations.submissions.show',
                $mode === 'draft' ? $campaign->slug : $submission
            )
            ->with(
                'success',
                $mode === 'draft'
                    ? 'Votre brouillon a ete enregistre.'
                    : 'Votre inscription a ete envoyee avec succes.'
            );
    }
}
