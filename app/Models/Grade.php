<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Grade extends Model
{
    protected $fillable = [
        'name',
        'corps_id',
    ];

    public function corps(): BelongsTo
    {
        return $this->belongsTo(Corps::class);
    }

    public function campaigns(): BelongsToMany
    {
        return $this->belongsToMany(RegistrationCampaign::class, 'campaign_grade')->withTimestamps();
    }
}
