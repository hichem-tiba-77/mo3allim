<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /** Sample clips (the AI tutor uses each video's `content` text, not the clip). */
    private const CLIPS = [
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    ];

    public function run(): void
    {
        // Demo accounts (password: "password")
        $teacher = User::updateOrCreate(['email' => 'teacher@demo.dz'], [
            'name' => 'Prof. Yasmine', 'password' => Hash::make('password'),
            'role' => User::ROLE_TEACHER, 'has_completed_onboarding' => true,
        ]);
        // Original team accounts (kept so existing logins keep working)
        User::updateOrCreate(['email' => 'elena@lumenandslate.edu'], [
            'name' => 'Elena M.', 'password' => Hash::make('password123'),
            'role' => User::ROLE_TEACHER, 'has_completed_onboarding' => true,
        ]);
        User::updateOrCreate(['email' => 'student@lumenandslate.edu'], [
            'name' => 'Alex Dev', 'password' => Hash::make('password123'),
            'role' => User::ROLE_CLIENT, 'has_completed_onboarding' => false,
        ]);
        User::updateOrCreate(['email' => 'student@demo.dz'], [
            'name' => 'Amine', 'password' => Hash::make('password'),
            'role' => User::ROLE_CLIENT, 'has_completed_onboarding' => false,
        ]);

        $tags = [
            'Linux basics for beginners' => [['Linux', 'Terminal', 'DevOps'], []],
            'Git & GitHub' => [['Git', 'GitHub', 'DevOps'], ['Linux']],
            'Docker from zero' => [['Docker', 'Containers', 'DevOps'], ['Linux']],
            'Kubernetes introduction' => [['Kubernetes', 'Containers', 'DevOps', 'Cloud'], ['Docker', 'Linux']],
            'React fundamentals' => [['React', 'JavaScript', 'Web', 'Frontend'], ['HTML/CSS', 'JavaScript']],
            'Networking basics: IP, subnetting, routing' => [['Networking', 'IP', 'Subnetting', 'Routing'], []],
        ];

        foreach (CourseContent::courses() as $i => $data) {
            [$courseTags, $prereqs] = $tags[$data['title']] ?? [[$data['track']], []];

            $course = Course::create([
                'teacher_id' => $teacher->id,
                'title' => $data['title'],
                'slug' => Str::slug($data['title']),
                'subtitle' => $data['track'].' · '.ucfirst($data['level']).' · '.strtoupper($data['language']),
                'description' => $data['description'],
                'track_number' => str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT),
                'level' => $data['level'],
                'duration_weeks' => count($data['sections']),
                'max_seats' => 200,
                'price' => $data['price'],
                'tags' => $courseTags,
                'prerequisites' => $prereqs,
                'is_published' => true,
                'track' => $data['track'],
                'language' => $data['language'],
                'exercise' => $data['exercise'],
            ]);

            foreach ($data['sections'] as $j => [$title, $content]) {
                $course->videos()->create([
                    'title' => str_pad((string) ($j + 1), 2, '0', STR_PAD_LEFT).' · '.$title,
                    'description' => Str::limit($content, 140),
                    'content' => $content,
                    'video_url' => self::CLIPS[$j % count(self::CLIPS)],
                    'duration_seconds' => 300 + 60 * $j,
                    'order_index' => $j + 1,
                    'is_preview' => $j === 0,
                ]);
            }

            foreach ($data['quiz'] as [$question, $options, $correct, $explanation]) {
                $course->questions()->create([
                    'question' => $question, 'options' => $options,
                    'correct_index' => $correct, 'explanation' => $explanation,
                ]);
            }
        }
    }
}
