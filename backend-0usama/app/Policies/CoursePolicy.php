<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Course $course): bool
    {
        if ($course->is_published) {
            return true;
        }

        return $user !== null && $user->isTeacher() && $course->teacher_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->isTeacher();
    }

    public function update(User $user, Course $course): bool
    {
        return $user->isTeacher() && $course->teacher_id === $user->id;
    }

    public function delete(User $user, Course $course): bool
    {
        return $user->isTeacher() && $course->teacher_id === $user->id;
    }

    public function enroll(User $user, Course $course): bool
    {
        return $user->isClient() && $course->is_published;
    }
}
