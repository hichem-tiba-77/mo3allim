<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    protected $fillable = [
        'teacher_id',
        'title',
        'slug',
        'subtitle',
        'description',
        'track_number',
        'level',
        'duration_weeks',
        'max_seats',
        'price',
        'tags',
        'prerequisites',
        'is_published',
        'track',
        'language',
        'exercise',
    ];

    protected function casts(): array
    {
        return [
            'duration_weeks' => 'integer',
            'max_seats' => 'integer',
            'price' => 'integer',
            'tags' => 'array',
            'prerequisites' => 'array',
            'is_published' => 'boolean',
        ];
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function learners(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot(['status', 'enrolled_at'])
            ->withTimestamps();
    }

    public function videos(): HasMany
    {
        return $this->hasMany(CourseVideo::class)->orderBy('order_index');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(QuizQuestion::class);
    }

    public function tutorQuestions(): HasMany
    {
        return $this->hasMany(TutorQuestion::class);
    }
}
