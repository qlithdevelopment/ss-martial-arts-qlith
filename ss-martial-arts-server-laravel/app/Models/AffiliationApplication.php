<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AffiliationApplication extends Model
{
    protected $fillable = [
        'academy_name',
        'name',
        'permanent_address',
        'pin_code',
        'district_name',
        'contact_no',
        'sex',
        'date_of_birth',
        'nationality',
        'martial_arts_experience',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
    ];

    protected $appends = ['age'];

    public function getAgeAttribute()
    {
        return $this->date_of_birth
            ? $this->date_of_birth->age
            : null;
    }
}
