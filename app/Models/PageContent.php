<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageContent extends Model
{
    protected $fillable = ['section', 'key', 'value', 'type'];

    /**
     * Return all content as a flat map keyed by "section.key".
     */
    public static function allFlat(): array
    {
        return static::all()
            ->mapWithKeys(fn ($item) => ["{$item->section}.{$item->key}" => $item->value])
            ->toArray();
    }

    /**
     * Upsert a single content item.
     */
    public static function set(string $section, string $key, string $value): void
    {
        static::updateOrCreate(
            ['section' => $section, 'key' => $key],
            ['value' => $value]
        );
    }
}
