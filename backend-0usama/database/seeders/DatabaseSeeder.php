<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $teacher = User::updateOrCreate(
            ['email' => 'elena@lumenandslate.edu'],
            [
                'name' => 'Elena M.',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_TEACHER,
                'has_completed_onboarding' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'student@lumenandslate.edu'],
            [
                'name' => 'Alex Dev',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_CLIENT,
                'has_completed_onboarding' => false,
            ]
        );

        $courses = [
            [
                'title' => 'Autonomous AI Agents',
                'slug' => 'autonomous-ai-agents',
                'subtitle' => 'Tool-use, memory & evals',
                'description' => 'Design tool-using AI agents that reason reliably in production. Covers planning loops, structured outputs, memory, and automated eval harnesses.',
                'track_number' => '01',
                'level' => 'intermediate',
                'duration_weeks' => 6,
                'max_seats' => 12,
                'price' => 260,
                'tags' => ['AI Agents', 'LLM Engineering', 'Python', 'TypeScript', 'Evals'],
                'prerequisites' => ['JavaScript', 'Python', 'REST APIs'],
            ],
            [
                'title' => 'AI Product Interfaces',
                'slug' => 'ai-product-interfaces',
                'subtitle' => 'Beyond chat boxes',
                'description' => 'Craft streaming canvases, inline copilot flows, and human-in-the-loop UI controls with Next.js, React, and Framer Motion.',
                'track_number' => '02',
                'level' => 'intermediate',
                'duration_weeks' => 4,
                'max_seats' => 10,
                'price' => 210,
                'tags' => ['Next.js', 'React', 'AI Interfaces', 'TypeScript', 'Streaming UI'],
                'prerequisites' => ['HTML/CSS', 'JavaScript', 'React'],
            ],
            [
                'title' => 'Applied RAG & Vector Search',
                'slug' => 'applied-rag-vector-search',
                'subtitle' => 'Hybrid retrieval & citations',
                'description' => 'Build knowledge systems developers trust: chunking strategies, embeddings, hybrid BM25 + vector search, reranking, and grounded citations.',
                'track_number' => '04',
                'level' => 'advanced',
                'duration_weeks' => 8,
                'max_seats' => 14,
                'price' => 320,
                'tags' => ['RAG', 'Vector Search', 'Embeddings', 'SQL', 'Python'],
                'prerequisites' => ['Python', 'SQL'],
            ],
            [
                'title' => 'Full-Stack AI Apps',
                'slug' => 'full-stack-ai-apps',
                'subtitle' => 'Next.js + Laravel AI pipelines',
                'description' => 'Connect streaming Next.js frontends to resilient Laravel APIs, Sanctum auth, background queues, and LLM orchestration.',
                'track_number' => '06',
                'level' => 'intermediate',
                'duration_weeks' => 5,
                'max_seats' => 12,
                'price' => 230,
                'tags' => ['Laravel', 'PHP', 'Next.js', 'Full-Stack AI', 'Queues'],
                'prerequisites' => ['PHP', 'Laravel', 'JavaScript'],
            ],
            [
                'title' => 'AI Capstone Residency',
                'slug' => 'ai-capstone-residency',
                'subtitle' => 'Ship a production AI product',
                'description' => 'Ship one portfolio-defining AI product from dataset curation and evals to deployment with weekly engineer critiques.',
                'track_number' => '09',
                'level' => 'advanced',
                'duration_weeks' => 10,
                'max_seats' => 8,
                'price' => 410,
                'tags' => ['AI Agents', 'Full-Stack AI', 'System Design', 'Deployment'],
                'prerequisites' => ['Git', 'TypeScript', 'REST APIs'],
            ],
        ];

        foreach ($courses as $course) {
            $created = Course::updateOrCreate(
                ['slug' => $course['slug']],
                [...$course, 'teacher_id' => $teacher->id, 'is_published' => true]
            );

            if ($created->videos()->count() === 0) {
                $created->videos()->createMany([
                    [
                        'title' => '01 · Architecture & Studio Setup',
                        'description' => "Core concepts, mental models, and setting up your local environment for {$created->title}.",
                        'video_url' => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                        'duration_seconds' => 315,
                        'order_index' => 1,
                        'is_preview' => true,
                    ],
                    [
                        'title' => '02 · Live Build & Evals Walkthrough',
                        'description' => "Step-by-step live coding session covering real edge cases, latency, and evaluation traces in {$created->title}.",
                        'video_url' => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                        'duration_seconds' => 480,
                        'order_index' => 2,
                        'is_preview' => false,
                    ],
                ]);
            }
        }
    }
}
