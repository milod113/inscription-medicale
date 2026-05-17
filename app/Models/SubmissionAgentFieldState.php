<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionAgentFieldState extends Model
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_BLOCKED = 'blocked';
    public const STATUS_NOT_APPLICABLE = 'not_applicable';

    protected $fillable = [
        'registration_submission_id',
        'form_field_id',
        'status',
        'comment',
        'updated_by',
        'completed_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    public static function statusOptions(): array
    {
        return [
            self::STATUS_PENDING,
            self::STATUS_IN_PROGRESS,
            self::STATUS_COMPLETED,
            self::STATUS_BLOCKED,
            self::STATUS_NOT_APPLICABLE,
        ];
    }

    public function submission()
    {
        return $this->belongsTo(RegistrationSubmission::class, 'registration_submission_id');
    }

    public function field()
    {
        return $this->belongsTo(FormField::class, 'form_field_id');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
