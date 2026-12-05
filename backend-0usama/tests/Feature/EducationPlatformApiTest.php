<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class EducationPlatformApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_with_frontend_referer_does_not_trigger_csrf_mismatch(): void
    {
        User::factory()->create([
            'email' => 'student@lumenandslate.edu',
            'password' => Hash::make('password123'),
            'role' => User::ROLE_CLIENT,
            'has_completed_onboarding' => false,
        ]);

        $response = $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'Referer' => 'http://localhost:3000/',
        ])->postJson('/api/login', [
            'email' => 'student@lumenandslate.edu',
            'password' => 'password123',
        ]);

        $response->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertJsonPath('requires_onboarding', true)
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_client_registers_logs_in_and_completes_first_time_onboarding(): void
    {
        $registerResponse = $this->postJson('/api/register', [
            'name' => 'Sara IT Student',
            'email' => 'sara@dev.edu',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'role' => 'client',
        ]);

        $registerResponse->assertCreated()
            ->assertJsonPath('user.role', 'client')
            ->assertJsonPath('requires_onboarding', true);

        $token = $registerResponse->json('token');

        $onboardingResponse = $this->withToken($token)->postJson('/api/onboarding', [
            'skills_have' => ['JavaScript', 'PHP', 'SQL', 'Git'],
            'learning_goals' => ['AI Agents', 'RAG', 'Next.js'],
            'experience_level' => 'student',
            'current_role' => 'Computer Science Student',
            'weekly_hours' => 10,
        ]);

        $onboardingResponse->assertOk()
            ->assertJsonPath('user.has_completed_onboarding', true)
            ->assertJsonPath('learner_profile.experience_level', 'student')
            ->assertJsonCount(4, 'learner_profile.skills_have')
            ->assertJsonCount(3, 'learner_profile.learning_goals');
    }

    public function test_teacher_ownership_and_client_authorization_are_enforced(): void
    {
        $teacherA = User::factory()->create([
            'role' => User::ROLE_TEACHER,
            'has_completed_onboarding' => true,
        ]);
        $teacherB = User::factory()->create([
            'role' => User::ROLE_TEACHER,
            'has_completed_onboarding' => true,
        ]);
        $client = User::factory()->create([
            'role' => User::ROLE_CLIENT,
            'has_completed_onboarding' => true,
        ]);

        // Client cannot create a course
        $this->actingAs($client, 'sanctum')
            ->postJson('/api/courses', [
                'title' => 'Unauthorized Course',
                'description' => 'Should fail.',
            ])
            ->assertForbidden();

        // Teacher A creates a course
        $createResponse = $this->actingAs($teacherA, 'sanctum')
            ->postJson('/api/courses', [
                'title' => 'LLM Evals & Guardrails',
                'subtitle' => 'Testing AI in production',
                'description' => 'Hands-on course for IT devs building reliable AI.',
                'level' => 'intermediate',
                'duration_weeks' => 4,
                'max_seats' => 15,
                'price' => 250,
                'tags' => ['Evals', 'LLM Engineering', 'Python'],
                'prerequisites' => ['Python', 'REST APIs'],
            ]);

        $createResponse->assertCreated();
        $courseId = $createResponse->json('course.id');

        // Teacher B cannot update or delete Teacher A's course
        $this->actingAs($teacherB, 'sanctum')
            ->patchJson("/api/courses/{$courseId}", ['price' => 100])
            ->assertForbidden();

        $this->actingAs($teacherB, 'sanctum')
            ->deleteJson("/api/courses/{$courseId}")
            ->assertForbidden();

        // Teacher A can update own course
        $this->actingAs($teacherA, 'sanctum')
            ->patchJson("/api/courses/{$courseId}", ['price' => 280])
            ->assertOk()
            ->assertJsonPath('course.price', 280);
    }

    public function test_client_can_enroll_in_course_and_teacher_cannot_access_client_onboarding(): void
    {
        $teacher = User::factory()->create([
            'role' => User::ROLE_TEACHER,
            'has_completed_onboarding' => true,
        ]);

        $client = User::factory()->create([
            'role' => User::ROLE_CLIENT,
            'has_completed_onboarding' => false,
        ]);

        $course = Course::create([
            'teacher_id' => $teacher->id,
            'title' => 'AI Agents Studio',
            'slug' => 'ai-agents-studio',
            'description' => 'Build real agents.',
            'max_seats' => 10,
            'price' => 260,
            'is_published' => true,
        ]);

        $this->actingAs($client, 'sanctum')
            ->postJson("/api/courses/{$course->id}/enroll")
            ->assertCreated();

        // Teacher cannot enroll in a course
        $this->actingAs($teacher, 'sanctum')
            ->postJson("/api/courses/{$course->id}/enroll")
            ->assertForbidden();

        $this->actingAs($client, 'sanctum')
            ->getJson('/api/my-courses')
            ->assertOk()
            ->assertJsonCount(1, 'courses');

        $this->actingAs($teacher, 'sanctum')
            ->postJson('/api/onboarding', [
                'skills_have' => ['Python'],
                'learning_goals' => ['AI'],
            ])
            ->assertForbidden();
    }

    public function test_teacher_can_add_course_videos_and_client_can_fetch_them(): void
    {
        $teacher = User::factory()->create(['role' => User::ROLE_TEACHER]);
        $client = User::factory()->create(['role' => User::ROLE_CLIENT]);

        $course = Course::create([
            'teacher_id' => $teacher->id,
            'title' => 'RAG Studio',
            'slug' => 'rag-studio',
            'description' => 'Learn RAG.',
            'is_published' => true,
        ]);

        // Client cannot add a video
        $this->actingAs($client, 'sanctum')
            ->postJson("/api/courses/{$course->id}/videos", [
                'title' => 'Hacked Video',
                'video_url' => 'https://example.com/v.mp4',
            ])
            ->assertForbidden();

        // Teacher adds a video
        $this->actingAs($teacher, 'sanctum')
            ->postJson("/api/courses/{$course->id}/videos", [
                'title' => '01 · Chunking & Embeddings',
                'description' => 'How to chunk markdown and codebases.',
                'video_url' => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                'duration_seconds' => 300,
            ])
            ->assertCreated()
            ->assertJsonPath('video.title', '01 · Chunking & Embeddings');

        // Anyone can fetch course videos
        $this->getJson("/api/courses/{$course->id}/videos")
            ->assertOk()
            ->assertJsonCount(1, 'videos');
    }
}
