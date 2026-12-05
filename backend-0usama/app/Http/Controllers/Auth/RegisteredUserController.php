<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class RegisteredUserController extends Controller
{
    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => ['sometimes', 'string', Rule::in([User::ROLE_CLIENT, User::ROLE_TEACHER])],
        ]);

        $role = $validated['role'] ?? User::ROLE_CLIENT;

        $user = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password']),
            'role' => $role,
            'has_completed_onboarding' => $role === User::ROLE_TEACHER,
        ]);

        event(new Registered($user));

        $token = $user->createToken(
            'auth-token',
            ["role:{$user->role}"]
        )->plainTextToken;

        return response()->json([
            'user' => $user->load('learnerProfile'),
            'token' => $token,
            'requires_onboarding' => $user->isClient() && ! $user->has_completed_onboarding,
        ], 201);
    }
}
