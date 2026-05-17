<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'name',
        'prime_contagion',
    ];

    protected $casts = [
        'prime_contagion' => 'decimal:2',
    ];
}
