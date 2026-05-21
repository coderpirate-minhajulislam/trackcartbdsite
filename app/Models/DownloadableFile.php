<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DownloadableFile extends Model
{
    protected $fillable = [
        'name',
        'original_name',
        'path',
        'size',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'size' => 'integer',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
