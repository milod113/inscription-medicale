<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionFieldReview extends Model
{
    public const STATUS_OK = 'ok';
    public const STATUS_MISSING = 'missing';
    public const STATUS_INCORRECT = 'incorrect';
    public const STATUS_COMPLETED_BY_AGENT = 'completed_by_agent';

    protected $fillable = [
        'registration_submission_id',
        'form_field_id',
        'status',
        'comment',
    ];

    public function submission()
    {
        return $this->belongsTo(RegistrationSubmission::class, 'registration_submission_id');
    }

    public function field()
    {
        return $this->belongsTo(FormField::class, 'form_field_id');
    }
}
