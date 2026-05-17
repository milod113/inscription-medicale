<?php

use App\Http\Controllers\Admin\AdminCampaignController;
use App\Http\Controllers\Admin\AdminFormFieldController;
use App\Http\Controllers\Admin\AdminFormStepController;
use App\Http\Controllers\Admin\AdminSubmissionController;
use App\Http\Controllers\PublicRegistrationController;
use App\Models\RegistrationCampaign;
use App\Models\RegistrationSubmission;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'campaigns' => Schema::hasTable('registration_campaigns')
            ? RegistrationCampaign::query()
                ->where('status', 'published')
                ->latest()
                ->get()
                ->map(fn (RegistrationCampaign $campaign) => [
                    'id' => $campaign->id,
                    'title' => $campaign->title,
                    'slug' => $campaign->slug,
                    'description' => $campaign->description,
                    'status' => $campaign->status,
                    'starts_at' => optional($campaign->starts_at)?->toIso8601String(),
                    'ends_at' => optional($campaign->ends_at)?->toIso8601String(),
                    'is_open' => $campaign->isOpen(),
                ])
            : [],
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $user = request()->user();
        $campaignsTableExists = Schema::hasTable('registration_campaigns');
        $submissionsTableExists = Schema::hasTable('registration_submissions');

        return Inertia::render('Dashboard', [
            'availableCampaigns' => $campaignsTableExists
                ? RegistrationCampaign::query()
                    ->where('status', 'published')
                    ->latest()
                    ->get()
                    ->map(fn (RegistrationCampaign $campaign) => [
                        'id' => $campaign->id,
                        'title' => $campaign->title,
                        'slug' => $campaign->slug,
                        'description' => $campaign->description,
                        'starts_at' => optional($campaign->starts_at)?->toIso8601String(),
                        'ends_at' => optional($campaign->ends_at)?->toIso8601String(),
                        'is_open' => $campaign->isOpen(),
                    ])
                : [],
            'mySubmissions' => $campaignsTableExists && $submissionsTableExists
                ? RegistrationSubmission::query()
                    ->with(['campaign', 'fieldReviews'])
                    ->where('user_id', $user->id)
                    ->latest()
                    ->get()
                    ->map(fn (RegistrationSubmission $submission) => [
                        'id' => $submission->id,
                        'status' => $submission->status,
                        'review_comment' => $submission->review_comment,
                        'submitted_at' => optional($submission->submitted_at)?->toIso8601String(),
                        'last_saved_at' => optional($submission->last_saved_at)?->toIso8601String(),
                        'review_flags' => [
                            'missing' => $submission->fieldReviews->where('status', 'missing')->count(),
                            'incorrect' => $submission->fieldReviews->where('status', 'incorrect')->count(),
                        ],
                        'campaign' => $submission->campaign ? [
                            'id' => $submission->campaign->id,
                            'title' => $submission->campaign->title,
                            'slug' => $submission->campaign->slug,
                            'status' => $submission->campaign->status,
                        ] : null,
                    ])
                : [],
        ]);
    })->name('dashboard');

    Route::get(
        'mes-inscriptions/{submission}',
        [PublicRegistrationController::class, 'submissionShow']
    )->name('registrations.submissions.show');

    Route::get(
        'mes-inscriptions/{submission}/pdf',
        [PublicRegistrationController::class, 'submissionPdf']
    )->name('registrations.submissions.pdf');
});

Route::middleware(['auth', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::resource('campaigns', AdminCampaignController::class);
        Route::get('submissions', [AdminSubmissionController::class, 'index'])
            ->name('submissions.index');
        Route::get('submissions-agent', [AdminSubmissionController::class, 'agentEntryIndex'])
            ->name('submissions.agent-entry');
        Route::get('submissions-agent/{submission}', [AdminSubmissionController::class, 'agentEntryShow'])
            ->name('submissions.agent-entry.show');
        Route::put('submissions-agent/{submission}', [AdminSubmissionController::class, 'agentEntryUpdate'])
            ->name('submissions.agent-entry.update');
        Route::get('submissions/{submission}', [AdminSubmissionController::class, 'show'])
            ->name('submissions.show');
        Route::put('submissions/{submission}', [AdminSubmissionController::class, 'update'])
            ->name('submissions.update');
        Route::post('submissions/{submission}/reopen', [AdminSubmissionController::class, 'reopen'])
            ->name('submissions.reopen');

        Route::post(
            'campaigns/{campaign}/steps',
            [AdminFormStepController::class, 'store']
        )->name('campaigns.steps.store');

        Route::put(
            'steps/{step}',
            [AdminFormStepController::class, 'update']
        )->name('steps.update');

        Route::delete(
            'steps/{step}',
            [AdminFormStepController::class, 'destroy']
        )->name('steps.destroy');

        Route::post(
            'campaigns/{campaign}/fields',
            [AdminFormFieldController::class, 'store']
        )->name('campaigns.fields.store');

        Route::put(
            'fields/{field}',
            [AdminFormFieldController::class, 'update']
        )->name('fields.update');

        Route::delete(
            'fields/{field}',
            [AdminFormFieldController::class, 'destroy']
        )->name('fields.destroy');
    });

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get(
        'inscriptions/{campaign:slug}',
        [PublicRegistrationController::class, 'show']
    )->name('registrations.show');

    Route::post(
        'inscriptions/{campaign:slug}',
        [PublicRegistrationController::class, 'store']
    )->name('registrations.store');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
