<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    protected $guarded = [];

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function sections()
    {
        return $this->hasMany(CourseSection::class)->orderBy('position');
    }

    public function questions()
    {
        return $this->hasMany(QuizQuestion::class);
    }

    public function tutorQuestions()
    {
        return $this->hasMany(TutorQuestion::class);
    }
}
