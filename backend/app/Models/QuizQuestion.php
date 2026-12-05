<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuizQuestion extends Model
{
    protected $guarded = [];

    protected $casts = ['options' => 'array', 'correct_index' => 'integer'];

    public function course()
    {
        return $this->belongsTo(Course::class);
    }
}
