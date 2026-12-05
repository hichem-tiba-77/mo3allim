<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearnerProfile extends Model
{
    protected $fillable = [
        'user_id',
        'skills_have',
        'learning_goals',
        'experience_level',
        'current_role',
        'weekly_hours',
    ];

    protected function casts(): array
    {
        return [
            'skills_have' => 'array',
            'learning_goals' => 'array',
            'weekly_hours' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
