<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FormStep extends Model
{
    protected $fillable = [
        'registration_campaign_id',
        'title',
        'description',
        'sort_order',
    ];

    protected $casts = [
        'sort_order' => 'integer',
    ];

    public function campaign()
    {
        return $this->belongsTo(RegistrationCampaign::class, 'registration_campaign_id');
    }

    public function fields()
    {
        return $this->hasMany(FormField::class)->orderBy('sort_order');
    }
}
