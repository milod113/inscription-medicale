<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistrationSubmission extends Model
{
    public const STATUS_DRAFT = 'draft';
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_UNDER_REVIEW = 'under_review';
    public const STATUS_NEEDS_CORRECTION = 'needs_correction';
    public const STATUS_VALIDATED = 'validated';
    public const STATUS_REJECTED = 'rejected';
    public const AGENT_STATUS_PENDING = 'pending';
    public const AGENT_STATUS_IN_PROGRESS = 'in_progress';
    public const AGENT_STATUS_COMPLETED = 'completed';
    public const AGENT_STATUS_BLOCKED = 'blocked';

    protected $fillable = [
        'registration_campaign_id',
        'user_id',
        'status',
        'agent_status',
        'current_step_index',
        'submitted_at',
        'last_saved_at',
        'reviewed_by',
        'reviewed_at',
        'review_comment',
        'correction_requested_at',
        'agent_note',
        'agent_completed_at',
        'agent_completed_by',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'last_saved_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'correction_requested_at' => 'datetime',
        'agent_completed_at' => 'datetime',
    ];

    public function campaign()
    {
        return $this->belongsTo(RegistrationCampaign::class, 'registration_campaign_id');
    }

    public function answers()
    {
        return $this->hasMany(RegistrationAnswer::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function agentCompleter()
    {
        return $this->belongsTo(User::class, 'agent_completed_by');
    }

    public function fieldReviews()
    {
        return $this->hasMany(SubmissionFieldReview::class);
    }

    public function agentFieldStates()
    {
        return $this->hasMany(SubmissionAgentFieldState::class);
    }
}
