<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create(['name' => 'Amine (student)', 'email' => 'student@demo.dz', 'password' => 'password', 'role' => 'student']);
        $teacher = User::create(['name' => 'Prof. Yasmine', 'email' => 'teacher@demo.dz', 'password' => 'password', 'role' => 'teacher']);

        foreach (CourseContent::courses() as $data) {
            $course = Course::create([
                'teacher_id' => $teacher->id,
                'title' => $data['title'],
                'description' => $data['description'],
                'track' => $data['track'],
                'level' => $data['level'],
                'language' => $data['language'],
                'price' => $data['price'],
                'type' => 'document',
                'exercise' => $data['exercise'],
            ]);
            foreach ($data['sections'] as $i => [$title, $content]) {
                $course->sections()->create(['position' => $i + 1, 'title' => $title, 'content' => $content]);
            }
            foreach ($data['quiz'] as [$question, $options, $correct, $explanation]) {
                $course->questions()->create([
                    'question' => $question,
                    'options' => $options,
                    'correct_index' => $correct,
                    'explanation' => $explanation,
                ]);
            }
        }
    }
}
