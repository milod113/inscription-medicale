<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FormField extends Model
{
    public const DATA_SOURCE_MANUAL = 'manual';
    public const DATA_SOURCE_SERVICES = 'services';
    public const DATA_SOURCE_CORPS = 'corps';
    public const DATA_SOURCE_GRADES = 'grades';

    protected $fillable = [
        'registration_campaign_id',
        'form_step_id',
        'label',
        'step_title',
        'key',
        'type',
        'placeholder',
        'help_text',
        'required',
        'filled_by_agent',
        'data_source',
        'options',
        'sort_order',
        'step_order',
        'is_active',
    ];

    protected $casts = [
        'required' => 'boolean',
        'filled_by_agent' => 'boolean',
        'options' => 'array',
        'step_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public static function dataSourceOptions(): array
    {
        return [
            self::DATA_SOURCE_MANUAL,
            self::DATA_SOURCE_SERVICES,
            self::DATA_SOURCE_CORPS,
            self::DATA_SOURCE_GRADES,
        ];
    }

    public function usesDynamicOptions(): bool
    {
        return in_array($this->data_source, [
            self::DATA_SOURCE_SERVICES,
            self::DATA_SOURCE_CORPS,
            self::DATA_SOURCE_GRADES,
        ], true);
    }

    public function campaign()
    {
        return $this->belongsTo(RegistrationCampaign::class, 'registration_campaign_id');
    }

    public function step()
    {
        return $this->belongsTo(FormStep::class, 'form_step_id');
    }
}
