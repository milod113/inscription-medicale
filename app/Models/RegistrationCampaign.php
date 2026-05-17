<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RegistrationCampaign extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'description',
        'starts_at',
        'ends_at',
        'status',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    public function fields()
    {
        return $this->hasMany(FormField::class)
            ->orderBy('sort_order');
    }

    public function steps()
    {
        return $this->hasMany(FormStep::class)
            ->orderBy('sort_order');
    }

    public function submissions()
    {
        return $this->hasMany(RegistrationSubmission::class);
    }

    /**
     * Obtenir les grades associés à cette campagne.
     */
    public function grades()
    {
        return $this->belongsToMany(Grade::class, 'campaign_grade')->withTimestamps();
    }

    public function primaryGrade(): ?Grade
    {
        return $this->grades()->with('corps')->first();
    }

    public function isOpen(): bool
    {
        if ($this->status !== 'published') {
            return false;
        }

        if ($this->starts_at && now()->lt($this->starts_at)) {
            return false;
        }

        if ($this->ends_at && now()->gt($this->ends_at)) {
            return false;
        }

        return true;
    }
}
