<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistrationAnswer extends Model
{
    protected $fillable = [
        'registration_submission_id',
        'form_field_id',
        'value',
    ];

    protected $casts = [
        'value' => 'array',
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